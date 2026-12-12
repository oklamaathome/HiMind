import mongoose from "mongoose";

const testResultSchema = new mongoose.Schema({

  userEmail: {
    type: String,
    required: true,
  },

  testId: {
    type: String,
    required: true,
  },

  testTitle: {
    type: String,
    required: true,
  },

  score: {
    type: Number,
    required: true,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },

});

export default mongoose.model(
  "TestResult",
  testResultSchema
);