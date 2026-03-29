const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    roomId: { type: String, index: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    trip: { type: mongoose.Schema.Types.ObjectId, ref: "Trip" },
    text: { type: String, default: "" },
    attachments: [{ url: String, type: String }],
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Message", messageSchema);
