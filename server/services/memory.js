import redis from "../db/redis.js";
import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";

const RECENT_MSG_COUNT = 12;
const REDIS_TTL = 60 * 60 * 24;

export async function getRecentMessages(userId) {
  const key = `messages:${userId}`;

  try {
    const cached = await redis.get(key);
    if (cached) return cached;
  } catch (err) {
    console.warn("Redis read failed, falling back to MongoDB:", err.message);
  }

  const docs = await Message.find({ userId })
    .select("role content")
    .sort({ createdAt: -1 })
    .limit(RECENT_MSG_COUNT);

  const messages = docs.reverse().map((m) => ({ role: m.role, content: m.content }));

  try {
    await redis.set(key, messages, { ex: REDIS_TTL });
  } catch (err) {
    console.warn("Redis write failed:", err.message);
  }

  return messages;
}

export async function saveMessage(userId, conversationId, role, content) {
  await Message.create({ userId, conversationId, role, content });

  try {
    const key = `messages:${userId}`;
    const cached = (await redis.get(key)) || [];
    const updated = [...cached, { role, content }].slice(-RECENT_MSG_COUNT);
    await redis.set(key, updated, { ex: REDIS_TTL });
  } catch (err) {
    console.warn("Redis cache update failed:", err.message);
  }
}

export async function getOrCreateConversation(userId) {
  // Match the original UTC day boundary (Postgres compared started_at
  // against a bare "YYYY-MM-DD" string, which it reads as midnight UTC) —
  // using local server time here would shift the cutoff if this ever runs
  // somewhere with a non-UTC TZ set.
  const now = new Date();
  const todayUTC = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  const existing = await Conversation.findOne({ userId, startedAt: { $gte: todayUTC } });
  if (existing) return existing._id;

  const created = await Conversation.create({ userId });
  return created._id;
}
