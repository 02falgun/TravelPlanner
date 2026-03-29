const bcrypt = require("bcryptjs");
const { OAuth2Client } = require("google-auth-library");
const User = require("../../models/User");
const Profile = require("../../models/Profile");
const Verification = require("../../models/Verification");
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require("../../services/jwt.service");
const { generateOtp, sendOtpEmail } = require("../../services/otp.service");
const { GOOGLE_CLIENT_ID } = require("../../config/env");

const googleClient = new OAuth2Client();

function authResponse(user) {
  return {
    success: true,
    token: signAccessToken(user),
    refreshToken: signRefreshToken(user),
    user: {
      id: String(user._id),
      email: user.email,
      username: user.username,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
    },
  };
}

async function register(req, res) {
  const { email, username, password } = req.validated.body;

  const existing = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username: username.toLowerCase() }] });
  if (existing) {
    return res.status(409).json({ code: "CONFLICT", message: "Email or username already exists" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    email,
    username,
    passwordHash,
    authProvider: "local",
  });

  await Profile.create({ user: user._id, firstName: username });
  return res.status(201).json(authResponse(user));
}

async function login(req, res) {
  const { username, password } = req.validated.body;
  const user = await User.findOne({ username: username.toLowerCase() });
  if (!user || !user.passwordHash) {
    return res.status(401).json({ code: "INVALID_CREDENTIALS", message: "Invalid credentials" });
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return res.status(401).json({ code: "INVALID_CREDENTIALS", message: "Invalid credentials" });
  }

  return res.json(authResponse(user));
}

async function refresh(req, res) {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ code: "BAD_REQUEST", message: "Missing refresh token" });
  }

  try {
    const payload = verifyRefreshToken(refreshToken);
    const user = await User.findById(payload.sub);
    if (!user || user.refreshTokenVersion !== payload.version) {
      return res.status(401).json({ code: "UNAUTHORIZED", message: "Invalid refresh token" });
    }

    return res.json(authResponse(user));
  } catch {
    return res.status(401).json({ code: "UNAUTHORIZED", message: "Invalid refresh token" });
  }
}

async function logout(req, res) {
  if (req.user) {
    req.user.refreshTokenVersion += 1;
    await req.user.save();
  }
  return res.json({ success: true, message: "Logged out" });
}

async function requestEmailOtp(req, res) {
  const { email } = req.validated.body;
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return res.status(404).json({ code: "NOT_FOUND", message: "User not found" });
  }

  const code = generateOtp();
  await Verification.create({
    user: user._id,
    type: "email_otp",
    code,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
  });

  await sendOtpEmail({ email: user.email, code });
  return res.json({ success: true, message: "OTP sent" });
}

async function verifyEmailOtp(req, res) {
  const { email, code } = req.validated.body;
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return res.status(404).json({ code: "NOT_FOUND", message: "User not found" });
  }

  const verification = await Verification.findOne({
    user: user._id,
    type: "email_otp",
    code,
    consumedAt: null,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  if (!verification) {
    return res.status(400).json({ code: "INVALID_OTP", message: "Invalid or expired OTP" });
  }

  verification.consumedAt = new Date();
  await verification.save();
  user.isEmailVerified = true;
  await user.save();

  return res.json({ success: true, message: "Email verified" });
}

async function googleOAuth(req, res) {
  if (!GOOGLE_CLIENT_ID) {
    return res.status(500).json({ code: "CONFIG_ERROR", message: "GOOGLE_CLIENT_ID is not configured" });
  }

  try {
    const { idToken } = req.validated.body;
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload?.email || !payload.email_verified) {
      return res.status(400).json({ code: "INVALID_GOOGLE_TOKEN", message: "Google account email is not verified" });
    }

    const email = payload.email.toLowerCase();
    const emailPrefix = email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "").toLowerCase() || "traveler";

    let user = await User.findOne({ email });
    if (!user) {
      let username = emailPrefix;
      let suffix = 1;
      while (await User.findOne({ username })) {
        username = `${emailPrefix}${suffix}`;
        suffix += 1;
      }

      user = await User.create({
        email,
        username,
        authProvider: "google",
        isEmailVerified: true,
      });

      await Profile.create({
        user: user._id,
        firstName: payload.given_name || username,
        lastName: payload.family_name || "",
        bio: "",
      });
    } else {
      if (user.authProvider !== "google") {
        user.authProvider = "google";
      }
      user.isEmailVerified = true;
      await user.save();
    }

    return res.json(authResponse(user));
  } catch (error) {
    return res.status(401).json({ code: "INVALID_GOOGLE_TOKEN", message: "Failed to verify Google token" });
  }
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  requestEmailOtp,
  verifyEmailOtp,
  googleOAuth,
};
