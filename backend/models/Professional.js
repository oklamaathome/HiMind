const mongoose = require("mongoose");

const ProfessionalSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    role: {
      type: String,
      default: "professional",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Professional",
  ProfessionalSchema
);