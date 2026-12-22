import Message from "../models/Message.js";
import User from "../models/User.js";
import PersonalityProfile from "../models/PersonalityProfile.js";
import { updatePersonalityProfile } from "../services/personality.js";

export async function runForUser(userId) {
  try {
    const docs = await Message.find({ userId })
      .select("role content")
      .sort({ createdAt: -1 })
      .limit(20);

    if (docs.length < 5) return;

    const messages = docs.reverse().map((m) => ({ role: m.role, content: m.content }));
    await updatePersonalityProfile(userId, messages);
  } catch (err) {
    console.warn(`Personality update failed for user ${userId}:`, err.message);
  }
}

export async function runPersonalityUpdateJob() {
  console.log("[PersonalityUpdater] Starting batch job...");

  try {
    const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);

    const recentlyUpdated = await PersonalityProfile.find({ updatedAt: { $gte: sixHoursAgo } }).select("userId");
    const skipIds = recentlyUpdated.map((r) => r.userId);

    const users = await User.find({ _id: { $nin: skipIds } }).select("_id");
    if (!users.length) return console.log("[PersonalityUpdater] Nothing to update.");

    for (const user of users) {
      await runForUser(user._id);
      await new Promise((r) => setTimeout(r, 500));
    }

    console.log(`[PersonalityUpdater] Updated ${users.length} profiles.`);
  } catch (err) {
    console.error("[PersonalityUpdater] Batch job failed:", err.message);
  }
}
