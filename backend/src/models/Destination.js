const mongoose = require("mongoose");

const destinationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    country: { type: String, default: "" },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

destinationSchema.index({ name: 1, country: 1 });

module.exports = mongoose.model("Destination", destinationSchema);
