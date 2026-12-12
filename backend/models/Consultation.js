import mongoose from "mongoose";

const consultationSchema = new mongoose.Schema({
  userEmail: String,
  age: Number,
  concern: String,
  date: String,
  time: String,
  paymentMethod: String,
}, { timestamps: true });

export default mongoose.model("Consultation", consultationSchema);