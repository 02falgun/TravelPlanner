const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Profile = require("../models/Profile");

async function seedInitialData() {
  const demoUser = await User.findOne({ username: "demo" });
  const hash = await bcrypt.hash("demo123", 10);

  let user = demoUser;
  if (!user) {
    user = await User.create({
      email: "demo@example.com",
      username: "demo",
      passwordHash: hash,
      isEmailVerified: true,
    });
  } else {
    user.passwordHash = hash;
    user.isEmailVerified = true;
    await user.save();
  }

  const profile = await Profile.findOne({ user: user._id });
  if (!profile) {
    await Profile.create({
      user: user._id,
      firstName: "Demo",
      lastName: "User",
      interests: ["hiking", "culture", "food"],
      travelStyle: ["budget", "adventure"],
      budgetMin: 300,
      budgetMax: 1000,
      preferredDestinations: ["Pokhara", "Kathmandu"],
      availableDateRanges: [{ start: new Date("2026-05-01"), end: new Date("2026-05-20") }],
      homeLocation: { type: "Point", coordinates: [85.324, 27.7172] },
      bio: "Always ready for the next adventure.",
    });
  }
}

module.exports = { seedInitialData };
