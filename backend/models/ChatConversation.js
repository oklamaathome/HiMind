import mongoose from "mongoose";

// One rolling conversation + long-term memory per logged-in user.
const messageSchema = new mongoose.Schema(
  {
    mid: { type: String, required: true },
    role: { type: String, enum: ["user", "bot"], required: true },
    text: { type: String, required: true },
    isSafety: { type: Boolean, default: false },
    detection: { type: mongoose.Schema.Types.Mixed }, // slim detection for insights/report
    recommendations: { type: mongoose.Schema.Types.Mixed },
    feedback: { type: String, enum: ["up", "down", null], default: null },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const chatConversationSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    messages: { type: [messageSchema], default: [] },
    memory: { type: String, default: "" },
    memoryUpdatedAt: { type: Date },
    userMessagesSinceMemory: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("ChatConversation", chatConversationSchema);
