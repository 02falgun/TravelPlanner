const express = require("express");
const Trip = require("../../models/Trip");
const { authRequired } = require("../../middleware/auth.middleware");

const router = express.Router();

router.post("/", authRequired, async (req, res) => {
  const trip = await Trip.create({
    ...req.body,
    creator: req.user._id,
    members: [{ user: req.user._id, role: "owner" }],
  });
  return res.status(201).json(trip);
});

router.get("/", authRequired, async (req, res) => {
  const query = {};
  if (req.query.destination) {
    query["destination.name"] = new RegExp(req.query.destination, "i");
  }
  if (req.query.minBudget || req.query.maxBudget) {
    query["budget.max"] = {
      ...(req.query.minBudget ? { $gte: Number(req.query.minBudget) } : {}),
      ...(req.query.maxBudget ? { $lte: Number(req.query.maxBudget) } : {}),
    };
  }
  const trips = await Trip.find(query).sort({ createdAt: -1 }).limit(100);
  return res.json(trips);
});

router.get("/:id", authRequired, async (req, res) => {
  const trip = await Trip.findById(req.params.id);
  if (!trip) return res.status(404).json({ code: "NOT_FOUND", message: "Trip not found" });
  return res.json(trip);
});

router.patch("/:id", authRequired, async (req, res) => {
  const trip = await Trip.findById(req.params.id);
  if (!trip) return res.status(404).json({ code: "NOT_FOUND", message: "Trip not found" });
  if (String(trip.creator) !== String(req.user._id)) {
    return res.status(403).json({ code: "FORBIDDEN", message: "Only creator can update trip" });
  }
  Object.assign(trip, req.body);
  await trip.save();
  return res.json(trip);
});

router.post("/:id/join", authRequired, async (req, res) => {
  const trip = await Trip.findById(req.params.id);
  if (!trip) return res.status(404).json({ code: "NOT_FOUND", message: "Trip not found" });

  const alreadyMember = trip.members.some((m) => String(m.user) === String(req.user._id));
  if (alreadyMember) return res.json({ success: true, message: "Already a member" });

  if (trip.members.length >= trip.maxMembers) {
    return res.status(400).json({ code: "TRIP_FULL", message: "Trip is full" });
  }

  trip.members.push({ user: req.user._id, role: "member" });
  if (trip.members.length >= trip.maxMembers) {
    trip.status = "full";
  }
  await trip.save();
  return res.json({ success: true, trip });
});

router.post("/:id/leave", authRequired, async (req, res) => {
  const trip = await Trip.findById(req.params.id);
  if (!trip) return res.status(404).json({ code: "NOT_FOUND", message: "Trip not found" });

  trip.members = trip.members.filter((m) => String(m.user) !== String(req.user._id));
  if (trip.status === "full") trip.status = "open";
  await trip.save();
  return res.json({ success: true, trip });
});

module.exports = router;
