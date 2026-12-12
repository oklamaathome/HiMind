import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    userEmail: {
      type: String,
      required: true,
    },

    age: {
      type: Number,
      required: true,
    },

    sessionType: {
      type: String,
      required: true, // CBT, Trauma, etc
    },

    totalDays: {
      type: Number,
      required: true, // 7, 14, 30
    },

    startDate: {
      type: String,
      required: true,
    },

    preferredTime: {
      type: String,
      required: true,
    },

    paymentMethod: {
      type: String,
      required: true,
    },

    notes: {
      type: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Session", sessionSchema);