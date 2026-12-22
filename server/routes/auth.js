import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { authRateLimit } from "../middleware/rateLimit.js";

const router = express.Router();
const TOKEN_EXPIRY = "30d";

// Used to run a real bcrypt.compare even when the email isn't found, so a
// login attempt takes the same amount of time either way and response
// timing can't be used to tell which emails have accounts.
const DUMMY_HASH = "$2b$12$05y9eaVyOgQyKkRUSdeZSOxKscYfPmYHrTL5zWTOfCsHSDcZNxm9K";

function signToken(userId) {
  return jwt.sign({ id: userId.toString() }, process.env.JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

router.post("/register", authRateLimit, async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password required." });
  if (password.length < 6) return res.status(400).json({ error: "Password must be 6+ characters." });

  try {
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ error: "An account with this email already exists." });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ email, passwordHash });

    res.status(201).json({ token: signToken(user._id), user: { id: user._id, email: user.email } });
  } catch (err) {
    console.error("Register error:", err);
    if (err.code === 11000) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }
    res.status(500).json({ error: "Could not create account." });
  }
});

router.post("/login", authRateLimit, async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password required." });

  try {
    const user = await User.findOne({ email });
    const valid = await bcrypt.compare(password, user?.passwordHash || DUMMY_HASH);

    if (!user || !valid) return res.status(401).json({ error: "Invalid email or password." });

    user.lastActive = new Date();
    await user.save();

    res.json({ token: signToken(user._id), user: { id: user._id, email: user.email } });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Login failed." });
  }
});

router.post("/anonymous", authRateLimit, async (req, res) => {
  try {
    const user = await User.create({ isAnonymous: true });
    res.status(201).json({ token: signToken(user._id), user: { id: user._id, isAnonymous: true } });
  } catch (err) {
    console.error("Anonymous error:", err);
    res.status(500).json({ error: "Could not create guest session." });
  }
});

router.post("/convert", authRateLimit, async (req, res) => {
  const { email, password } = req.body;
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) return res.status(401).json({ error: "No token." });
  if (!email || !password) return res.status(400).json({ error: "Email and password required." });
  if (password.length < 6) return res.status(400).json({ error: "Password must be 6+ characters." });

  try {
    const decoded = jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user?.isAnonymous) return res.status(400).json({ error: "Account already registered." });

    user.email = email;
    user.passwordHash = await bcrypt.hash(password, 12);
    user.isAnonymous = false;
    await user.save();

    res.json({ message: "Account created. Chat history preserved." });
  } catch (err) {
    console.error("Convert error:", err);
    if (err.code === 11000) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }
    res.status(500).json({ error: "Could not convert account." });
  }
});

export default router;
