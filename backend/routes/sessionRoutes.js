import express from "express";
import Session from "../models/Session.js";

const router = express.Router();

/* =========================
   CREATE SESSION
========================= */
router.post("/", async (req, res) => {
  try {
    const session = await Session.create(req.body);

    return res.status(201).json({
      success: true,
      message: "Session booked successfully 🌿",
      session,
    });

  } catch (error) {
    console.log("SESSION ERROR:", error.message);

    // IMPORTANT: show real validation error
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;