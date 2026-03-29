const express = require("express");
const Match = require("../../models/Match");
const Profile = require("../../models/Profile");
const { authRequired } = require("../../middleware/auth.middleware");
const { hybridMatchScore } = require("../../services/similarity.service");
const { rankBySignals } = require("../../services/recommendation.service");

const router = express.Router();

router.get("/suggestions", authRequired, async (req, res) => {
  const topN = Number(req.query.topN || 20);
  const sourceProfile = await Profile.findOne({ user: req.user._id });
  if (!sourceProfile) return res.status(404).json({ code: "NOT_FOUND", message: "Profile not found" });

  const candidateProfiles = await Profile.find({ user: { $ne: req.user._id } }).limit(200);
  const tokenUniverse = Array.from(
    new Set([
      ...(sourceProfile.interests || []),
      ...(sourceProfile.travelStyle || []),
      ...candidateProfiles.flatMap((profile) => [...(profile.interests || []), ...(profile.travelStyle || [])]),
    ])
  );

  const rawMatches = [];
  for (const candidate of candidateProfiles) {
    const { score, breakdown } = hybridMatchScore({
      profileA: sourceProfile,
      profileB: candidate,
      tokenUniverse,
    });

    const match = await Match.findOneAndUpdate(
      { sourceUser: req.user._id, targetUser: candidate.user },
      { score, breakdown, status: "suggested" },
      { upsert: true, returnDocument: "after" }
    );

    rawMatches.push({
      id: String(match._id),
      sourceUser: String(match.sourceUser),
      targetUser: String(match.targetUser),
      score,
      breakdown,
      status: match.status,
    });
  }

  const interactionsByUserId = new Map();
  const ranked = rankBySignals({ candidates: rawMatches, interactionsByUserId }).slice(0, topN);
  return res.json(ranked);
});

router.post("/:targetUserId/accept", authRequired, async (req, res) => {
  const match = await Match.findOneAndUpdate(
    { sourceUser: req.user._id, targetUser: req.params.targetUserId },
    { status: "accepted" },
    { returnDocument: "after" }
  );
  if (!match) return res.status(404).json({ code: "NOT_FOUND", message: "Match not found" });
  return res.json(match);
});

router.post("/:targetUserId/reject", authRequired, async (req, res) => {
  const match = await Match.findOneAndUpdate(
    { sourceUser: req.user._id, targetUser: req.params.targetUserId },
    { status: "rejected" },
    { returnDocument: "after" }
  );
  if (!match) return res.status(404).json({ code: "NOT_FOUND", message: "Match not found" });
  return res.json(match);
});

module.exports = router;
