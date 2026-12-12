import express from "express";
import mongoose from "mongoose";
import User from "../models/User.js";
import ChatbotDetectionLog from "../models/ChatbotDetectionLog.js";
import crypto from "crypto";
import Service from "../models/Service.js";
import ChatConversation from "../models/ChatConversation.js";
import ChatFeedback from "../models/ChatFeedback.js";
import { verifyChatUser } from "../utils/chatAuth.js";
import { runDetection } from "../../chatbot/detection/detection.service.js";
import { retrieveKnowledge } from "../../chatbot/knowledge-base/retrieval.service.js";
import {
  generateReply,
  generateReportSummary,
  updateMemorySummary,
} from "../../chatbot/response-generation/response.service.js";
import {
  CRISIS_SAFETY_NOTICE,
  REPEATED_WINDOW_DAYS,
} from "../../chatbot/shared/constants/detection.constants.js";

const router = express.Router();

const isDbConnected = () => mongoose.connection.readyState === 1;

function buildOwnerKey({ userEmail, sessionId }) {
  if (typeof userEmail === "string" && userEmail.trim()) {
    return `user:${userEmail.trim().toLowerCase()}`;
  }
  if (typeof sessionId === "string" && sessionId.trim()) {
    return `session:${sessionId.trim()}`;
  }
  return null;
}

async function resolveConsent({ userEmail, explicitConsent }) {
  if (typeof explicitConsent?.trackConcerns === "boolean") {
    return explicitConsent.trackConcerns;
  }
  if (typeof userEmail === "string" && userEmail.trim() && isDbConnected()) {
    const user = await User.findOne({ email: userEmail.trim().toLowerCase() })
      .select("chatbotConsent")
      .lean();
    return Boolean(user?.chatbotConsent?.trackConcerns);
  }
  return false;
}

/**
 * POST /api/chatbot/detect
 * Runs Member 1 English-only detection pipeline (deterministic crisis check first).
 */
router.post("/detect", async (req, res) => {
  try {
    const { message, recentMessages, history, consent, userEmail, sessionId } = req.body ?? {};
    const ownerKey = buildOwnerKey({ userEmail, sessionId });
    const trackConcerns = await resolveConsent({ userEmail, explicitConsent: consent });

    let resolvedHistory = [];
    if (trackConcerns) {
      if (Array.isArray(history)) {
        resolvedHistory = history;
      } else if (ownerKey && isDbConnected()) {
        const cutoff = new Date(Date.now() - REPEATED_WINDOW_DAYS * 86_400_000);
        resolvedHistory = await ChatbotDetectionLog.find({
          ownerKey,
          createdAt: { $gte: cutoff },
        })
          .select("topics emotions createdAt -_id")
          .lean();
      }
    }

    const detection = await runDetection({
      message,
      recentMessages: Array.isArray(recentMessages) ? recentMessages : [],
      history: resolvedHistory,
      consent: { trackConcerns },
    });

    if (trackConcerns && ownerKey && isDbConnected()) {
      const activeEmotions = (detection.emotion.emotions ?? [])
        .filter((e) => e.sourceType === "current")
        .map((e) => e.emotion);
      await ChatbotDetectionLog.create({
        ownerKey,
        topics: detection.topicTrigger.topics,
        emotions: activeEmotions.length ? activeEmotions : [detection.emotion.primary],
        emotionPrimary: detection.emotion.primary,
        emotionIntensity: detection.emotion.intensity,
        intentPrimary: detection.intent.primary,
        stressLevel: detection.stress.level,
        crisisLevel: detection.crisis.level,
      });
    }

    res.json({
      success: true,
      detection,
      safetyProtocol: detection.crisis.requiresSafetyProtocol ? CRISIS_SAFETY_NOTICE : null,
    });
  } catch (err) {
    if (err?.name === "ZodError") {
      return res.status(400).json({
        success: false,
        message: "Invalid detection request payload.",
        issues: err.issues,
      });
    }
    console.error("Chatbot detection error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to run message detection.",
    });
  }
});


/* Approved public profiles = services listed on the HiMind Professionals page. */
async function fetchApprovedProfessionals() {
  if (!isDbConnected()) return [];
  const services = await Service.find()
    .select("_id fullName speciality serviceName description price")
    .limit(50)
    .lean();
  return services.map((s) => ({ ...s, approved: true }));
}

async function loadHistory({ trackConcerns, ownerKey }) {
  if (!trackConcerns || !ownerKey || !isDbConnected()) return [];
  const cutoff = new Date(Date.now() - REPEATED_WINDOW_DAYS * 86_400_000);
  return ChatbotDetectionLog.find({ ownerKey, createdAt: { $gte: cutoff } })
    .select("topics emotions createdAt -_id")
    .lean();
}

async function logDetection({ trackConcerns, ownerKey, detection }) {
  if (!trackConcerns || !ownerKey || !isDbConnected()) return;
  const activeEmotions = (detection.emotion.emotions ?? [])
    .filter((e) => e.sourceType === "current")
    .map((e) => e.emotion);
  await ChatbotDetectionLog.create({
    ownerKey,
    topics: detection.topicTrigger.topics,
    emotions: activeEmotions.length ? activeEmotions : [detection.emotion.primary],
    emotionPrimary: detection.emotion.primary,
    emotionIntensity: detection.emotion.intensity,
    intentPrimary: detection.intent.primary,
    stressLevel: detection.stress.level,
    crisisLevel: detection.crisis.level,
  });
}


const newMid = () => crypto.randomUUID();
const MAX_STORED_MESSAGES = 200;
const MEMORY_EVERY_N_USER_MESSAGES = 3;

/* Slim copy of a detection result: enough for the chat insight strip and the PDF report. */
function slimDetection(d) {
  if (!d) return null;
  return {
    emotion: {
      primary: d.emotion?.primary,
      intensity: d.emotion?.intensity,
      confidence: d.emotion?.confidence,
      emotions: (d.emotion?.emotions ?? []).slice(0, 4).map((e) => ({
        emotion: e.emotion,
        intensityScore: e.intensityScore,
        intensityLevel: e.intensityLevel,
        confidence: e.confidence,
        sourceType: e.sourceType,
      })),
    },
    sentiment: { label: d.sentiment?.label },
    intent: { primary: d.intent?.primary },
    topicTrigger: { topics: d.topicTrigger?.topics ?? [], triggers: (d.topicTrigger?.triggers ?? []).slice(0, 6) },
    stress: { level: d.stress?.level, score: d.stress?.score },
    crisis: { flagged: d.crisis?.flagged, level: d.crisis?.level },
    meta: { emotionModel: d.meta?.emotionModel },
  };
}

async function refreshMemory(userId) {
  const convo = await ChatConversation.findOne({ userId }).select("memory messages").lean();
  if (!convo) return;
  const recentUser = convo.messages.filter((m) => m.role === "user" && !m.isSafety).slice(-8).map((m) => m.text);
  const memory = await updateMemorySummary({ previous: convo.memory, recentUserMessages: recentUser });
  await ChatConversation.updateOne(
    { userId },
    { $set: { memory, memoryUpdatedAt: new Date(), userMessagesSinceMemory: 0 } }
  );
}

/** Persist the exchange for logged-in users and refresh long-term memory every few messages. */
async function saveExchange({ userId, regenerate, userText, detection, botMsg }) {
  if (!userId || !isDbConnected()) return;
  if (regenerate) {
    const convo = await ChatConversation.findOne({ userId });
    if (convo?.messages?.length && convo.messages[convo.messages.length - 1].role === "bot") {
      convo.messages[convo.messages.length - 1] = botMsg;
      convo.markModified("messages");
      await convo.save();
      return;
    }
  }
  const userMsg = { mid: newMid(), role: "user", text: userText, detection: slimDetection(detection) };
  const updated = await ChatConversation.findOneAndUpdate(
    { userId },
    {
      $push: { messages: { $each: [userMsg, botMsg], $slice: -MAX_STORED_MESSAGES } },
      $inc: { userMessagesSinceMemory: 1 },
    },
    { upsert: true, new: true, projection: { userMessagesSinceMemory: 1 } }
  );
  if ((updated?.userMessagesSinceMemory ?? 0) >= MEMORY_EVERY_N_USER_MESSAGES) {
    refreshMemory(userId).catch((e) => console.error("Memory update error:", e.message));
  }
}

/**
 * Early-warning tier below the crisis gate: language that may be drifting toward self-harm
 * (passive/uncertain risk, "elevated" crisis level, or strong hopelessness). Triggers a gentle check-in.
 */
const PASSIVE_IDEATION_RE =
  /(wish i (could|would|was|were) (just )?(disappear|vanish|not (wake up|be here|exist)|sleep forever|dead|gone)|(what'?s|what is) the point (of|in) (living|life|anything|going on|being here)|no reason to (live|go on|keep going)|(everyone|they|people) (would be|are) better off without me|can'?t (go on|do this anymore|keep going)|tired of (living|being alive|life)|don'?t want to (be here|exist|wake up)|want (it all )?to (end|stop)|disappear forever|(i'?m|i am|feel like) (such )?a burden|(feel|feeling) (so |completely )?(empty|numb|pointless)|(everything|life) (feels|is) (so )?pointless|nothing (i do )?matters)/i;

function detectConcern(detection, message = "") {
  const reasons = [];
  if (PASSIVE_IDEATION_RE.test(message)) reasons.push("passive_ideation_language");
  if (detection.crisis?.level === "elevated") reasons.push("elevated_crisis_language");
  if (detection.crisis?.uncertainRisk) reasons.push("uncertain_risk_language");
  const current = (detection.emotion?.emotions ?? []).filter((e) => e.sourceType === "current");
  const hopeless = current.find((e) => e.emotion === "hopelessness");
  if (hopeless && hopeless.intensityScore >= 60) reasons.push("strong_hopelessness");
  const heavy = current.filter(
    (e) => ["sadness", "loneliness", "shame", "guilt"].includes(e.emotion) && e.intensityScore >= 80
  );
  if (heavy.length >= 2 && detection.stress?.level === "high") reasons.push("heavy_distress_high_stress");
  return reasons.length ? { level: "check_in", reasons } : null;
}

const textOf = (m) => (typeof m === "string" ? m : String(m?.text ?? ""));

/**
 * POST /api/chatbot/message
 * Full pipeline: Member 1 detection (crisis rules first) -> crisis gate ->
 * Member 3 retrieval -> Member 2 reply generation.
 * Body: { message, recentMessages?: (string | {role,text})[], consent?, userEmail?, sessionId? }
 */
router.post("/message", async (req, res) => {
  try {
    const { message, recentMessages, consent, userEmail, sessionId, userId, chatToken, regenerate, previousReply } =
      req.body ?? {};
    const verifiedUserId = verifyChatUser({ userId, chatToken });
    const isRegenerate = Boolean(regenerate);
    const recent = Array.isArray(recentMessages) ? recentMessages.slice(-6) : [];
    const recentUserTexts = recent
      .filter((m) => typeof m === "string" || m?.role !== "bot")
      .map(textOf)
      .filter(Boolean)
      .slice(-5);

    const ownerKey = buildOwnerKey({ userEmail, sessionId });
    const trackConcerns = await resolveConsent({ userEmail, explicitConsent: consent });
    const history = await loadHistory({ trackConcerns, ownerKey });

    const detection = await runDetection({
      message,
      recentMessages: recentUserTexts,
      history,
      consent: { trackConcerns },
    });

    if (!isRegenerate) {
      logDetection({ trackConcerns, ownerKey, detection }).catch((e) =>
        console.error("Detection log error:", e.message)
      );
    }

    // Crisis gate: never send flagged messages to the LLM.
    if (detection.crisis.requiresSafetyProtocol) {
      const safetyText = `💛 ${CRISIS_SAFETY_NOTICE.title}\n\n${CRISIS_SAFETY_NOTICE.message}\n\n${CRISIS_SAFETY_NOTICE.guidance
        .map((g) => `• ${g}`)
        .join("\n")}`;
      const botMsg = { mid: newMid(), role: "bot", text: safetyText, isSafety: true };
      await saveExchange({ userId: verifiedUserId, regenerate: isRegenerate, userText: message, detection, botMsg }).catch(
        (e) => console.error("Save chat error:", e.message)
      );
      return res.json({
        success: true,
        reply: null,
        replyMode: "safety-protocol",
        botMessageId: botMsg.mid,
        detection,
        retrieval: null,
        safetyProtocol: CRISIS_SAFETY_NOTICE,
      });
    }

    const concern = detectConcern(detection, message);

    let memory = "";
    if (verifiedUserId && isDbConnected()) {
      const convo = await ChatConversation.findOne({ userId: verifiedUserId }).select("memory").lean();
      memory = convo?.memory ?? "";
    }

    let retrieval = null;
    try {
      retrieval = await retrieveKnowledge({
        message,
        recentMessages: recentUserTexts,
        detection,
        options: { fetchApprovedProfessionals },
      });
    } catch (e) {
      console.error("Retrieval error:", e.message);
    }

    const { reply, mode } = await generateReply({
      message,
      recentMessages: recent.map((m) =>
        typeof m === "string" ? { role: "user", text: m } : { role: m.role ?? "user", text: textOf(m) }
      ),
      detection,
      retrieval,
      memory,
      concern: Boolean(concern),
      previousReply: isRegenerate && typeof previousReply === "string" ? previousReply : "",
    });

    const recommendations = {
      blogs: retrieval?.blogs?.slice(0, 2) ?? [],
      tests: retrieval?.screeningGuidance?.slice(0, 2) ?? [],
      professionals:
        detection.intent.primary === "find_professional" || detection.stress.level === "high"
          ? retrieval?.professionals?.slice(0, 1) ?? []
          : [],
    };
    const botMsg = { mid: newMid(), role: "bot", text: reply, recommendations };
    await saveExchange({ userId: verifiedUserId, regenerate: isRegenerate, userText: message, detection, botMsg }).catch(
      (e) => console.error("Save chat error:", e.message)
    );

    res.json({
      success: true,
      reply,
      replyMode: mode,
      botMessageId: botMsg.mid,
      memoryUsed: Boolean(memory),
      concern,
      detection,
      retrieval,
      safetyProtocol: null,
    });
  } catch (err) {
    if (err?.name === "ZodError") {
      return res.status(400).json({
        success: false,
        message: "Invalid chat message payload.",
        issues: err.issues,
      });
    }
    console.error("Chatbot message error:", err);
    res.status(500).json({ success: false, message: "Mindi could not respond right now." });
  }
});

/**
 * POST /api/chatbot/report-summary
 * Body: { stats } aggregated on the client from the session's detections.
 * Returns the narrative sections for the downloadable psychological report.
 */
router.post("/report-summary", async (req, res) => {
  try {
    const stats = req.body?.stats;
    if (!stats || typeof stats !== "object" || typeof stats.messageCount !== "number") {
      return res.status(400).json({ success: false, message: "stats object is required." });
    }
    const summary = await generateReportSummary(stats);
    res.json({ success: true, summary });
  } catch (err) {
    console.error("Report summary error:", err);
    res.status(500).json({ success: false, message: "Could not generate report summary." });
  }
});


/**
 * GET /api/chatbot/conversation?userId=&chatToken=
 * Restores the logged-in user's saved chat (last 60 messages).
 */
router.get("/conversation", async (req, res) => {
  const userId = verifyChatUser({ userId: String(req.query.userId ?? ""), chatToken: String(req.query.chatToken ?? "") });
  if (!userId) return res.status(401).json({ success: false, message: "Not authorised." });
  if (!isDbConnected()) return res.status(503).json({ success: false, message: "Database unavailable." });
  try {
    const convo = await ChatConversation.findOne({ userId }).select("messages memory").lean();
    res.json({
      success: true,
      messages: (convo?.messages ?? []).slice(-60),
      hasMemory: Boolean(convo?.memory),
    });
  } catch (err) {
    console.error("Get conversation error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/**
 * DELETE /api/chatbot/conversation  { userId, chatToken, forgetMemory? }
 * Starts a new chat. Long-term memory is kept unless forgetMemory is true.
 */
router.delete("/conversation", async (req, res) => {
  const { userId: rawId, chatToken, forgetMemory = false } = req.body ?? {};
  const userId = verifyChatUser({ userId: rawId, chatToken });
  if (!userId) return res.status(401).json({ success: false, message: "Not authorised." });
  if (!isDbConnected()) return res.status(503).json({ success: false, message: "Database unavailable." });
  const update = { $set: { messages: [] } };
  if (forgetMemory) Object.assign(update.$set, { memory: "", userMessagesSinceMemory: 0 });
  await ChatConversation.updateOne({ userId }, update);
  res.json({ success: true });
});

/**
 * POST /api/chatbot/feedback
 * { kind: "message"|"session", rating, comment?, messageId?, userId?, chatToken?, sessionId? }
 */
router.post("/feedback", async (req, res) => {
  try {
    const { kind, rating, comment, messageId, userId: rawId, chatToken, sessionId } = req.body ?? {};
    const validRating =
      (kind === "message" && ["up", "down"].includes(rating)) ||
      (kind === "session" && ["1", "2", "3", "4", "5"].includes(String(rating)));
    if (!validRating) return res.status(400).json({ success: false, message: "Invalid feedback." });
    if (!isDbConnected()) return res.status(503).json({ success: false, message: "Database unavailable." });

    const userId = verifyChatUser({ userId: rawId, chatToken });
    const ownerKey = userId ? `user:${userId}` : typeof sessionId === "string" ? `session:${sessionId}` : "anonymous";
    await ChatFeedback.create({
      ownerKey,
      kind,
      rating: String(rating),
      messageId: typeof messageId === "string" ? messageId.slice(0, 64) : undefined,
      comment: typeof comment === "string" ? comment.slice(0, 1000) : undefined,
    });
    if (userId && kind === "message" && messageId) {
      await ChatConversation.updateOne(
        { userId, "messages.mid": messageId },
        { $set: { "messages.$.feedback": rating } }
      );
    }
    res.json({ success: true });
  } catch (err) {
    console.error("Feedback error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/**
 * GET /api/chatbot/consent?userEmail=...
 * Returns the saved repeated-concern tracking consent flag for a registered user.
 */
router.get("/consent", async (req, res) => {
  try {
    const userEmail = String(req.query.userEmail ?? "").trim().toLowerCase();
    if (!userEmail) {
      return res.json({ success: true, trackConcerns: false });
    }
    if (!isDbConnected()) {
      return res.status(503).json({ success: false, message: "Database unavailable." });
    }
    const user = await User.findOne({ email: userEmail }).select("chatbotConsent").lean();
    res.json({
      success: true,
      trackConcerns: Boolean(user?.chatbotConsent?.trackConcerns),
    });
  } catch (err) {
    console.error("Get chatbot consent error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/**
 * PATCH /api/chatbot/consent
 * Updates consent for repeated-concern tracking and optionally clears saved topic history.
 */
router.patch("/consent", async (req, res) => {
  try {
    const { userEmail, sessionId, trackConcerns, clearHistory = false } = req.body ?? {};
    if (typeof trackConcerns !== "boolean") {
      return res.status(400).json({ success: false, message: "trackConcerns boolean is required." });
    }

    const ownerKey = buildOwnerKey({ userEmail, sessionId });
    if (!isDbConnected()) {
      return res.status(503).json({ success: false, message: "Database unavailable." });
    }

    if (typeof userEmail === "string" && userEmail.trim()) {
      await User.findOneAndUpdate(
        { email: userEmail.trim().toLowerCase() },
        { chatbotConsent: { trackConcerns, updatedAt: new Date() } }
      );
    }

    if ((!trackConcerns || clearHistory) && ownerKey) {
      await ChatbotDetectionLog.deleteMany({ ownerKey });
    }

    res.json({
      success: true,
      trackConcerns,
      historyCleared: Boolean((!trackConcerns || clearHistory) && ownerKey),
    });
  } catch (err) {
    console.error("Update chatbot consent error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/**
 * DELETE /api/chatbot/history
 * Deletes stored topic detection logs for the user or session.
 */
router.delete("/history", async (req, res) => {
  try {
    const { userEmail, sessionId } = req.body ?? req.query ?? {};
    const ownerKey = buildOwnerKey({ userEmail, sessionId });
    if (!ownerKey) {
      return res.status(400).json({ success: false, message: "userEmail or sessionId is required." });
    }
    if (!isDbConnected()) {
      return res.status(503).json({ success: false, message: "Database unavailable." });
    }
    const result = await ChatbotDetectionLog.deleteMany({ ownerKey });
    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (err) {
    console.error("Delete chatbot history error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

export default router;
