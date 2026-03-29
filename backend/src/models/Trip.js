const mongoose = require("mongoose");

const tripMemberSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    role: { type: String, enum: ["owner", "member"], default: "member" },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const itinerarySchema = new mongoose.Schema(
  {
    day: Number,
    activity: String,
  },
  { _id: true }
);

const tripSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, index: true },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    destination: {
      name: String,
      country: String,
      placeId: String,
      location: { type: [Number], default: [0, 0] },
    },
    budget: { min: Number, max: Number },
    dates: { start: Date, end: Date },
    interests: [String],
    maxMembers: { type: Number, default: 5 },
    members: [tripMemberSchema],
    itinerary: [itinerarySchema],
    description: { type: String, default: "" },
    status: { type: String, enum: ["open", "full", "completed", "cancelled"], default: "open" },
  },
  { timestamps: true }
);

tripSchema.index({ "destination.name": "text" });
tripSchema.index({ interests: 1 });
tripSchema.index({ "dates.start": 1, "dates.end": 1 });

module.exports = mongoose.model("Trip", tripSchema);
