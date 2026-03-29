const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const multer = require("multer");

const { FRONTEND_ORIGINS } = require("./config/env");
const { applySecurityMiddleware } = require("./middleware/security.middleware");
const { generalLimiter } = require("./middleware/rateLimit.middleware");
const { authRequired } = require("./middleware/auth.middleware");
const { notFoundHandler, errorHandler } = require("./middleware/error.middleware");

const User = require("./models/User");
const Profile = require("./models/Profile");
const Trip = require("./models/Trip");
const Destination = require("./models/Destination");
const Expense = require("./models/Expense");
const { signAccessToken } = require("./services/jwt.service");

const authRoutes = require("./modules/auth/auth.routes");
const usersRoutes = require("./modules/users/users.routes");
const profilesRoutes = require("./modules/profiles/profiles.routes");
const tripsRoutes = require("./modules/trips/trips.routes");
const matchesRoutes = require("./modules/matches/matches.routes");
const chatRoutes = require("./modules/chat/chat.routes");
const reviewsRoutes = require("./modules/reviews/reviews.routes");
const moderationRoutes = require("./modules/moderation/moderation.routes");
const recommendationsRoutes = require("./modules/recommendations/recommendations.routes");

const upload = multer({ storage: multer.memoryStorage() });
const app = express();

applySecurityMiddleware(app);
app.use(generalLimiter);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || FRONTEND_ORIGINS.includes(origin)) return callback(null, true);
      return callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "travel-companion-backend", database: "mongodb" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/profiles", profilesRoutes);
app.use("/api/matches", matchesRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/reviews", reviewsRoutes);
app.use("/api/moderation", moderationRoutes);
app.use("/api/recommendations", recommendationsRoutes);

// Contract aliases for QA/integration tests
app.post("/register", (req, res, next) => {
  req.url = "/register";
  authRoutes(req, res, next);
});

app.post("/login", (req, res, next) => {
  req.url = "/login";
  authRoutes(req, res, next);
});

app.get("/profile", authRequired, (req, res) => {
  return res.json({
    id: String(req.user._id),
    email: req.user.email,
    username: req.user.username,
    role: req.user.role,
    isEmailVerified: req.user.isEmailVerified,
  });
});

app.post("/create", authRequired, async (req, res) => {
  const payload = req.body || {};
  const destinationName = typeof payload.destination === "string" ? payload.destination : payload.destination?.name || "";
  const destinationCountry = typeof payload.destination === "object" ? payload.destination?.country || "" : "";
  const trip = await Trip.create({
    title: payload.title || "Untitled Trip",
    creator: req.user._id,
    destination: { name: destinationName, country: destinationCountry, location: [0, 0] },
    dates: {
      start: payload.startDate || payload.start_date || null,
      end: payload.endDate || payload.end_date || null,
    },
    interests: Array.isArray(payload.interests) ? payload.interests : [],
    maxMembers: Number(payload.members || payload.maxMembers || 5),
    description: payload.description || "",
    members: [{ user: req.user._id, role: "owner" }],
    itinerary: payload.itinerary || [],
  });
  return res.status(201).json({ id: String(trip._id), title: trip.title });
});

app.get("/search", authRequired, async (req, res) => {
  const query = {};
  const destinationQuery = req.query.destination || req.query.q;
  if (destinationQuery) {
    query["destination.name"] = new RegExp(String(destinationQuery), "i");
  }
  const trips = await Trip.find(query).sort({ createdAt: -1 }).limit(100);
  return res.json(trips);
});

app.get("/recommend", authRequired, async (req, res, next) => {
  req.url = `/suggestions${req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : ""}`;
  matchesRoutes(req, res, next);
});

app.post("/send", authRequired, async (req, res) => {
  const roomId = String(req.body.roomId || "global");
  const message = await require("./models/Message").create({
    roomId,
    sender: req.user._id,
    text: req.body.text || req.body.content || "",
    attachments: req.body.attachments || [],
    readBy: [req.user._id],
  });
  return res.status(201).json(message);
});

app.get("/messages", authRequired, async (req, res) => {
  const roomId = String(req.query.roomId || "global");
  const messages = await require("./models/Message").find({ roomId }).sort({ createdAt: -1 }).limit(50);
  return res.json(messages.reverse());
});

// Backward-compatible endpoints for existing frontend pages
app.post("/users/api/register/", async (req, res) => {
  const { username, email, password } = req.body || {};
  if (!username || !email || !password) {
    return res.status(400).json({ message: "username, email and password are required" });
  }

  const existing = await User.findOne({ $or: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }] });
  if (existing) {
    return res.status(409).json({ message: "Username or email already exists." });
  }

  const user = await User.create({
    username,
    email,
    passwordHash: await bcrypt.hash(password, 10),
    authProvider: "local",
  });

  await Profile.create({ user: user._id, firstName: username });

  return res.status(201).json({
    success: true,
    message: "Registered successfully",
    user: {
      id: String(user._id),
      username: user.username,
      email: user.email,
      first_name: username,
      last_name: "",
      dob: "",
      gender: "other",
      phone: "",
      city: "",
      country: "",
      profile_photo: "",
      joined_at: new Date().toISOString().slice(0, 10),
    },
  });
});

app.post("/users/api/login/", async (req, res) => {
  const { username, password } = req.body || {};
  const user = await User.findOne({ username: String(username || "").toLowerCase() });
  if (!user || !user.passwordHash) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const ok = await bcrypt.compare(password || "", user.passwordHash);
  if (!ok) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const profile = await Profile.findOne({ user: user._id });
  return res.json({
    success: true,
    message: "Login successful",
    token: signAccessToken(user),
    user: {
      id: String(user._id),
      username: user.username,
      email: user.email,
      first_name: profile?.firstName || user.username,
      last_name: profile?.lastName || "",
      dob: "",
      gender: "other",
      phone: "",
      city: "",
      country: "",
      profile_photo: "",
      joined_at: user.createdAt.toISOString().slice(0, 10),
    },
  });
});

app.get("/api/destinations/", async (req, res) => {
  const q = String(req.query.q || "").trim();
  const query = q ? { name: new RegExp(q, "i") } : {};
  const destinations = await Destination.find(query).sort({ createdAt: 1 });
  return res.json(destinations.map((d) => ({ id: String(d._id), name: d.name, country: d.country, description: d.description })));
});

app.patch("/api/users/:id/", upload.single("profile_photo"), async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });

  const profile = await Profile.findOneAndUpdate(
    { user: user._id },
    {
      $set: {
        ...(req.file
          ? { bio: "", profile_photo: `data:${req.file.mimetype || "image/png"};base64,${req.file.buffer.toString("base64")}` }
          : {}),
      },
    },
    { new: true, upsert: true }
  );

  return res.json({ profile_photo: profile.profile_photo || "" });
});

app.get("/api/trips/trips/", async (_req, res) => {
  const trips = await Trip.find().sort({ createdAt: -1 });
  return res.json(
    trips.map((trip) => ({
      id: String(trip._id),
      title: trip.title,
      name: trip.title,
      destination: trip.destination,
      start_date: trip.dates?.start,
      end_date: trip.dates?.end,
      description: trip.description || "",
      is_public: true,
      itinerary: trip.itinerary || [],
    }))
  );
});

app.get("/api/trips/destinations/", async (_req, res) => {
  const destinations = await Destination.find().sort({ createdAt: 1 });
  return res.json(destinations.map((d) => ({ id: String(d._id), name: d.name })));
});

app.get("/api/trips/expenses/", async (_req, res) => {
  const expenses = await Expense.find().sort({ createdAt: 1 });
  return res.json(expenses.map((e) => ({ id: String(e._id), title: e.title, amount: e.amount })));
});

app.post("/api/trips/", authRequired, async (req, res) => {
  const payload = req.body || {};
  const trip = await Trip.create({
    title: payload.title || "Untitled Trip",
    creator: req.user._id,
    destination: payload.destination || { name: "", country: "" },
    dates: {
      start: payload.start_date || null,
      end: payload.end_date || null,
    },
    description: payload.description || "",
    itinerary: payload.itinerary || [
      { day: 1, activity: "Arrival and local exploration" },
      { day: 2, activity: "Top attractions and food tour" },
    ],
    members: [{ user: req.user._id, role: "owner" }],
  });

  if (trip.destination?.name) {
    const exists = await Destination.findOne({ name: new RegExp(`^${trip.destination.name}$`, "i") });
    if (!exists) {
      await Destination.create({
        name: trip.destination.name,
        country: trip.destination.country || "",
        description: "Added from trip planner",
      });
    }
  }

  return res.status(201).json({ id: String(trip._id) });
});

app.get("/api/trips/:id/", async (req, res) => {
  const trip = await Trip.findById(req.params.id);
  if (!trip) return res.status(404).json({ message: "Trip not found" });
  return res.json({
    id: String(trip._id),
    title: trip.title,
    destination: trip.destination,
    start_date: trip.dates?.start,
    end_date: trip.dates?.end,
    description: trip.description || "",
    itinerary: (trip.itinerary || []).map((item, idx) => ({ id: idx + 1, day: item.day, activity: item.activity })),
  });
});

// Mount protected trip module routes after legacy compatibility routes
// so dashboard endpoints like /api/trips/trips/ are not shadowed by /api/trips/:id.
app.use("/api/trips", tripsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
