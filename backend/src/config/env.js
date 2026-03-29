require("dotenv").config();

const RAW_MONGODB_URI = process.env.MONGODB_URI || "";
const MONGODB_URI = RAW_MONGODB_URI.includes("<db_password>") && process.env.DB_PASSWORD
  ? RAW_MONGODB_URI.replace("<db_password>", encodeURIComponent(process.env.DB_PASSWORD))
  : RAW_MONGODB_URI;

const FRONTEND_ORIGINS = (process.env.FRONTEND_ORIGINS || process.env.FRONTEND_ORIGIN || "http://localhost:3000,http://localhost:3001")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

module.exports = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.BACKEND_PORT || 8000),
  MONGODB_URI,
  FRONTEND_ORIGINS,
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || "dev_access_secret_change_me",
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || "dev_refresh_secret_change_me",
  ACCESS_TOKEN_TTL: process.env.ACCESS_TOKEN_TTL || "15m",
  REFRESH_TOKEN_TTL: process.env.REFRESH_TOKEN_TTL || "7d",
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
};
