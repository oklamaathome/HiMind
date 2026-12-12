import crypto from "crypto";

// Lightweight signed token so chat history can only be read by the logged-in owner.
const secret = () => process.env.JWT_SECRET || "himind-dev-secret";

export const signChatToken = (userId) =>
  crypto.createHmac("sha256", secret()).update(`chat:${userId}`).digest("hex");

export function verifyChatUser({ userId, chatToken }) {
  if (typeof userId !== "string" || typeof chatToken !== "string" || !userId || !chatToken) return null;
  const expected = signChatToken(userId);
  const a = Buffer.from(expected);
  const b = Buffer.from(chatToken);
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? userId : null;
}
