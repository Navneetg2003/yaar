import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  startedAt: { type: Date, default: Date.now },
  endedAt: { type: Date, default: null },
  messageCount: { type: Number, default: 0 },
});

conversationSchema.index({ userId: 1, startedAt: -1 });

export default mongoose.model("Conversation", conversationSchema);
