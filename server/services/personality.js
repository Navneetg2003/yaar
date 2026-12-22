import PersonalityProfile from "../models/PersonalityProfile.js";
import { getYaarResponse } from "./ai.js";

export async function getPersonalityProfile(userId) {
  try {
    return await PersonalityProfile.findOne({ userId });
  } catch (err) {
    console.warn("Failed to fetch personality profile:", err.message);
    return null;
  }
}

export async function updatePersonalityProfile(userId, recentMessages) {
  if (!recentMessages || recentMessages.length < 5) return;

  const userMessages = recentMessages
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .join("\n---\n");

  const prompt = `Analyse these messages from a user and extract their communication personality.
Return ONLY a valid JSON object with exactly these 4 fields, nothing else:

{
  "language_style": "one sentence describing their language mix and formality",
  "humour_type": "one sentence describing their humour style",
  "emotional_pattern": "one sentence describing how they express emotions",
  "response_pref": "one sentence on what kind of responses they prefer"
}

User messages:
${userMessages}`;

  try {
    const raw = await getYaarResponse(prompt, null, []);
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const profile = JSON.parse(cleaned);

    await PersonalityProfile.findOneAndUpdate(
      { userId },
      {
        languageStyle: profile.language_style,
        humourType: profile.humour_type,
        emotionalPattern: profile.emotional_pattern,
        responsePref: profile.response_pref,
        updatedAt: new Date(),
      },
      { upsert: true, setDefaultsOnInsert: true }
    );

    console.log(`Personality updated for user ${userId}`);
  } catch (err) {
    console.warn("Personality update failed:", err.message);
  }
}
