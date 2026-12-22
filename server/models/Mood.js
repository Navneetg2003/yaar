import mongoose from "mongoose";

const moodSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  score: { type: Number, required: true, min: 1, max: 5 },
  label: { type: String, default: null },
  note: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
});

moodSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("Mood", moodSchema);
