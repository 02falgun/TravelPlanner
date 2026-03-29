const User = require("../models/User");
const { verifyAccessToken } = require("../services/jwt.service");

async function authRequired(req, res, next) {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    if (!token) {
      return res.status(401).json({ code: "UNAUTHORIZED", message: "Missing access token" });
    }

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub);

    if (!user || user.isBlocked) {
      return res.status(401).json({ code: "UNAUTHORIZED", message: "User not allowed" });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ code: "UNAUTHORIZED", message: "Invalid or expired token" });
  }
}

function adminRequired(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next();
}

module.exports = { authRequired, adminRequired };
