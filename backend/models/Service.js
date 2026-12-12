import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema({

  fullName: {
    type: String,
    required: true,
  },

  speciality: {
    type: String,
    required: true,
  },

  serviceName: {
    type: String,
    required: true,
  },

  description: {
    type: String,
    required: true,
  },

  price: {
    type: Number,
    required: true,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },

});

export default mongoose.model(
  "Service",
  serviceSchema
);