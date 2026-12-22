import express from "express";
import JournalEntry from "../models/JournalEntry.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const date = req.query.date || new Date().toISOString().split("T")[0];

  try {
    const entry = await JournalEntry.findOne({ userId, entryDate: date })
      .select("content entryDate updatedAt");

    res.json({ entry: entry || null });
  } catch (err) {
    console.error("Journal fetch error:", err);
    res.status(500).json({ error: "Could not fetch journal entry." });
  }
});

router.put("/", authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const { content, date } = req.body;
  const entryDate = date || new Date().toISOString().split("T")[0];

  if (typeof content !== "string") {
    return res.status(400).json({ error: "Content must be a string." });
  }

  try {
    const entry = await JournalEntry.findOneAndUpdate(
      { userId, entryDate },
      { content, updatedAt: new Date() },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.json({ entry });
  } catch (err) {
    console.error("Journal save error:", err);
    res.status(500).json({ error: "Could not save journal entry." });
  }
});

router.get("/dates", authMiddleware, async (req, res) => {
  const userId = req.user.id;

  try {
    const entries = await JournalEntry.find({ userId }).select("entryDate").sort({ entryDate: -1 });
    res.json({ dates: entries.map((e) => e.entryDate) });
  } catch (err) {
    console.error("Journal dates error:", err);
    res.status(500).json({ error: "Could not fetch journal dates." });
  }
});

export default router;
