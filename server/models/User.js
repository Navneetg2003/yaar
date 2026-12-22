import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    unique: true,
    // sparse: lets multiple anonymous users have no email at all without
    // tripping the unique index (Mongo treats every `null` as distinct
    // only when sparse is set — otherwise the second anonymous signup
    // would fail as a "duplicate" email).
    sparse: true,
  },
  passwordHash: { type: String, default: null },
  isAnonymous: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  lastActive: { type: Date, default: Date.now },
});

export default mongoose.model("User", userSchema);
