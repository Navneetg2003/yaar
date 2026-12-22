import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  conversationId: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", default: null },
  role: { type: String, enum: ["user", "assistant"], required: true },
  content: { type: String, required: true },
  flagged: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

// Every query in this app filters by userId and sorts by createdAt —
// this index makes those lookups fast as the collection grows (the
// original Postgres migrations didn't define one either, worth adding
// there too if you stay on Supabase for anything else later).
messageSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("Message", messageSchema);
