import mongoose from "mongoose";

const journalEntrySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  content: { type: String, required: true, default: "" },
  // Kept as a plain "YYYY-MM-DD" string (matching what the routes already
  // produce via toISOString().split("T")[0]) rather than a Date, so there's
  // no timezone conversion that could shift an entry onto the wrong day.
  entryDate: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

journalEntrySchema.index({ userId: 1, entryDate: 1 }, { unique: true });

export default mongoose.model("JournalEntry", journalEntrySchema);
