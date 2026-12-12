import mongoose from "mongoose";

const chatFeedbackSchema = new mongoose.Schema(
  {
    ownerKey: { type: String, index: true },
    kind: { type: String, enum: ["message", "session"], required: true },
    messageId: { type: String },
    rating: { type: String, required: true }, // "up" | "down" | "1".."5"
    comment: { type: String, maxlength: 1000 },
  },
  { timestamps: true }
);

export default mongoose.model("ChatFeedback", chatFeedbackSchema);
