import express from "express";
import TestResult from "../models/TestResult.js";

const router = express.Router();

/* SAVE TEST RESULT */
router.post("/save", async (req, res) => {
  try {
    const result = await TestResult.create(req.body);

    res.json({
      success: true,
      result,
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error saving test",
    });
  }
});

/* GET USER RESULTS */
router.get("/:email", async (req, res) => {
  try {
    const results = await TestResult.find({
      userEmail: req.params.email,
    });

    res.json(results);

  } catch (err) {
    res.status(500).json({
      success: false,
    });
  }
});

export default router;