const express = require("express");
const Message = require("../../models/Message");
const { authRequired } = require("../../middleware/auth.middleware");

const router = express.Router();

router.get("/rooms/:roomId/messages", authRequired, async (req, res) => {
  const limit = Number(req.query.limit || 50);
  const cursor = req.query.cursor ? new Date(req.query.cursor) : null;
  const query = { roomId: req.params.roomId };
  if (cursor) query.createdAt = { $lt: cursor };

  const messages = await Message.find(query).sort({ createdAt: -1 }).limit(limit);
  return res.json(messages.reverse());
});

router.post("/rooms/:roomId/messages", authRequired, async (req, res) => {
  const message = await Message.create({
    roomId: req.params.roomId,
    sender: req.user._id,
    text: req.body.text || "",
    attachments: req.body.attachments || [],
    readBy: [req.user._id],
  });

  return res.status(201).json(message);
});

module.exports = router;
