import express from "express";
import Mood from "../models/Mood.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.post("/", authMiddleware, async (req, res) => {
  const { score, label, note } = req.body;
  const userId = req.user.id;

  if (!score || typeof score !== "number" || score < 1 || score > 5) {
    return res.status(400).json({ error: "Score must be a number between 1 and 5." });
  }

  try {
    const mood = await Mood.create({ userId, score, label: label || null, note: note || null });
    res.status(201).json({ mood });
  } catch (err) {
    console.error("Mood log error:", err);
    res.status(500).json({ error: "Could not save mood." });
  }
});

router.get("/", authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const limit = Math.min(parseInt(req.query.limit) || 30, 90);

  try {
    const moods = await Mood.find({ userId }).sort({ createdAt: -1 }).limit(limit);
    res.json({ moods });
  } catch (err) {
    console.error("Mood fetch error:", err);
    res.status(500).json({ error: "Could not fetch mood history." });
  }
});

router.get("/summary", authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  try {
    const entries = await Mood.find({ userId, createdAt: { $gte: sevenDaysAgo } })
      .select("score label createdAt")
      .sort({ createdAt: 1 });

    const byDay = {};
    for (const entry of entries) {
      const day = entry.createdAt.toISOString().split("T")[0];
      if (!byDay[day]) byDay[day] = { scores: [], labels: [] };
      byDay[day].scores.push(entry.score);
      if (entry.label) byDay[day].labels.push(entry.label);
    }

    const summary = Object.entries(byDay).map(([date, { scores, labels }]) => ({
      date,
      avg: parseFloat((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)),
      count: scores.length,
      dominantLabel: labels[0] || null,
    }));

    res.json({ summary });
  } catch (err) {
    console.error("Mood summary error:", err);
    res.status(500).json({ error: "Could not fetch mood summary." });
  }
});

export default router;
