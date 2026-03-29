const mongoose = require("mongoose");
const { MONGODB_URI } = require("./env");

async function connectDatabase() {
  if (!MONGODB_URI) {
    throw new Error("Missing MONGODB_URI in environment");
  }

  if (MONGODB_URI.includes("<db_password>")) {
    throw new Error("MONGODB_URI still contains <db_password>. Set DB_PASSWORD or full URI.");
  }

  await mongoose.connect(MONGODB_URI);
}

module.exports = { connectDatabase };
