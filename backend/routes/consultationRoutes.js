import express from "express";
import Consultation from "../models/Consultation.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const consultation = await Consultation.create(req.body);

    res.status(201).json({
      success: true,
      message: "Booked successfully",
      consultation,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

export default router;