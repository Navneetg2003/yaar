import mongoose from "mongoose";

const personalityProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  languageStyle: { type: String, default: null },
  humourType: { type: String, default: null },
  emotionalPattern: { type: String, default: null },
  responsePref: { type: String, default: null },
  updatedAt: { type: Date, default: Date.now },
});

export default mongoose.model("PersonalityProfile", personalityProfileSchema);
