const mongoose = require("mongoose");

const dateRangeSchema = new mongoose.Schema(
  {
    start: Date,
    end: Date,
  },
  { _id: false }
);

const travelHistorySchema = new mongoose.Schema(
  {
    destination: String,
    start: Date,
    end: Date,
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true, index: true },
    firstName: { type: String, default: "" },
    lastName: { type: String, default: "" },
    bio: { type: String, default: "" },
    profile_photo: { type: String, default: "" },
    interests: [{ type: String, index: true }],
    budgetMin: { type: Number, default: 0 },
    budgetMax: { type: Number, default: 0 },
    travelStyle: [{ type: String }],
    preferredDestinations: [{ type: String }],
    availableDateRanges: [dateRangeSchema],
    travelHistory: [travelHistorySchema],
    homeLocation: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], default: [0, 0] },
    },
  },
  { timestamps: true }
);

profileSchema.index({ homeLocation: "2dsphere" });

module.exports = mongoose.model("Profile", profileSchema);
