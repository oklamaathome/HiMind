import express from "express";

const router = express.Router();

/* TEMP MEMORY STORAGE */
let testResults = [];

/* =========================
   SAVE TEST RESULT
========================= */
router.post("/save", async (req, res) => {

  try {

    const {
      userEmail,
      testId,
      testTitle,
      score,
    } = req.body;

    if (
      !userEmail ||
      !testId ||
      score === undefined
    ) {

      return res.status(400).json({
        message: "Missing fields",
      });
    }

    const result = {

      id: Date.now(),

      userEmail,

      testId,

      testTitle,

      score,

      createdAt: new Date(),
    };

    testResults.push(result);

    res.status(201).json({
      message: "Result saved",
      result,
    });

  }

  catch (err) {

    res.status(500).json({
      message: "Server Error",
    });
  }
});

/* =========================
   GET USER RESULTS
========================= */
router.get("/:email", (req, res) => {

  const email = req.params.email;

  const results = testResults.filter(
    (r) => r.userEmail === email
  );

  res.json(results);
});

export default router;