import mongoose from "mongoose";

/**
 * Stores non-sensitive topic detection metadata ONLY when the user has
 * explicitly consented to repeated-concern tracking (`trackConcerns: true`).
 * Raw message text and crisis keyword matches are never stored here.
 */
const chatbotDetectionLogSchema = new mongoose.Schema(
  {
    ownerKey: {
      type: String,
      required: true,
      index: true,
    },
    topics: {
      type: [String],
      default: [],
    },
    emotions: {
      type: [String],
      default: [],
    },
    emotionPrimary: {
      type: String,
    },
    emotionIntensity: {
      type: String,
    },
    intentPrimary: {
      type: String,
    },
    stressLevel: {
      type: String,
    },
    crisisLevel: {
      type: String,
      default: "none",
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

chatbotDetectionLogSchema.index({ ownerKey: 1, createdAt: -1 });

export default mongoose.model("ChatbotDetectionLog", chatbotDetectionLogSchema);
