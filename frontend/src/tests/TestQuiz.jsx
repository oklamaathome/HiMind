import { API_BASE } from "../services/api";
import React, {
  useState,
  useContext,
} from "react";

import {
  useParams,
  useNavigate,
} from "react-router-dom";

import tests from "./data/tests";

import { AuthContext }
from "../context/AuthContext";

const TestQuiz = () => {

  const { id } = useParams();

  const navigate = useNavigate();

  const { user } =
    useContext(AuthContext);

  const test =
    tests.find((t) => t.id === id);

  const [answers, setAnswers] =
    useState({});

  const [error, setError] =
    useState("");

  /* =========================
     HANDLE ANSWER
  ========================= */

  const handleAnswer = (
    qIndex,
    optionIndex
  ) => {

    setAnswers((prev) => ({
      ...prev,
      [qIndex]: optionIndex,
    }));

    setError("");
  };

  /* =========================
     CALCULATE SCORE
  ========================= */

  const calculateScore = () => {

    return Object.values(answers)
      .reduce((a, b) => a + b, 0);
  };

  /* =========================
     SUBMIT TEST
  ========================= */

  const handleSubmit = async () => {

    if (
      Object.keys(answers).length !==
      test.questions.length
    ) {

      setError(
        "⚠️ Please answer all questions."
      );

      return;
    }

    const score = calculateScore();

    try {

      // OPTIONAL BACKEND SAVE
      await fetch(
        `${API_BASE}/api/tests/save`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            userEmail: user?.email,
            testId: test.id,
            testTitle: test.title,
            score,
          }),
        }
      );

    } catch (err) {

      console.log(
        "Backend save skipped"
      );
    }

    /* =========================
       SAVE LOCAL RESULT
    ========================= */

    const previousResults =
      JSON.parse(
        localStorage.getItem(
          "testResults"
        )
      ) || [];

    const newResult = {
      testTitle: test.title,
      score,
      createdAt: new Date(),
    };

    localStorage.setItem(
      "testResults",

      JSON.stringify([
        ...previousResults,
        newResult,
      ])
    );

    navigate("/result", {
      state: {
        score,
        testTitle: test.title,
      },
    });
  };

  if (!test) {
    return (
      <h2 style={{ padding: 40 }}>
        Test not found
      </h2>
    );
  }

  /* =========================
     PROGRESS
  ========================= */

  const progress =
    (Object.keys(answers).length /
      test.questions.length) *
    100;

  return (

    <div style={styles.page}>

      {/* BACKGROUND BLOBS */}
      <div style={styles.blob1}></div>
      <div style={styles.blob2}></div>

      <div style={styles.container}>

        <h1 style={styles.title}>
          {test.title}
        </h1>

        <p style={styles.description}>
          {test.description}
        </p>

        {/* PROGRESS */}
        <div style={styles.progressWrapper}>
          <div
            style={{
              ...styles.progressBar,
              width: `${progress}%`,
            }}
          />
        </div>

        <p style={styles.progressText}>
          {Object.keys(answers).length}/
          {test.questions.length}
          {" "}answered
        </p>

        {/* ERROR */}
        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        {/* QUESTIONS */}
        {test.questions.map(
          (question, i) => (

            <div
              key={i}
              style={styles.questionCard}
            >

              <h3 style={styles.questionText}>
                {i + 1}.{" "}
                {question.text ||
                 question.q}
              </h3>

              <div
                style={styles.optionsContainer}
              >

                {(question.options || [])
                  .map(
                    (
                      option,
                      optionIndex
                    ) => (

                    <button
                      key={optionIndex}

                      onClick={() =>
                        handleAnswer(
                          i,
                          optionIndex
                        )
                      }

                      style={{
                        ...styles.optionBtn,

                        background:
                          answers[i] ===
                          optionIndex
                            ? "linear-gradient(135deg,#8fd3c1,#a6d7ff)"
                            : "white",

                        color:
                          answers[i] ===
                          optionIndex
                            ? "white"
                            : "#2e3a3f",

                        transform:
                          answers[i] ===
                          optionIndex
                            ? "scale(1.02)"
                            : "scale(1)",
                      }}
                    >

                      {option}

                    </button>

                  ))}

              </div>

            </div>

          )
        )}

        {/* SUBMIT */}
        <button
          onClick={handleSubmit}
          style={styles.submitBtn}
        >
          Submit Test ✨
        </button>

      </div>

    </div>
  );
};

export default TestQuiz;

/* =========================
   STYLES
========================= */

const styles = {

  page: {

    minHeight: "100vh",

    padding: "40px 20px",

    background:
      "linear-gradient(135deg,#fffdf5,#eefbf3,#eef6ff)",

    fontFamily: "Poppins",

    position: "relative",

    overflow: "hidden",
  },

  blob1: {

    position: "absolute",

    width: "300px",

    height: "300px",

    borderRadius: "50%",

    background: "#dff7ee",

    top: "-100px",

    left: "-100px",

    filter: "blur(90px)",
  },

  blob2: {

    position: "absolute",

    width: "300px",

    height: "300px",

    borderRadius: "50%",

    background: "#fff1cc",

    bottom: "-120px",

    right: "-100px",

    filter: "blur(90px)",
  },

  container: {

    maxWidth: "850px",

    margin: "auto",

    position: "relative",

    zIndex: 2,
  },

  title: {

    fontSize: "42px",

    textAlign: "center",

    color: "#2e3a3f",
  },

  description: {

    textAlign: "center",

    color: "#666",

    marginBottom: "30px",
  },

  progressWrapper: {

    width: "100%",

    height: "12px",

    background: "#e8f1ed",

    borderRadius: "30px",

    overflow: "hidden",

    marginBottom: "10px",
  },

  progressBar: {

    height: "100%",

    borderRadius: "30px",

    background:
      "linear-gradient(135deg,#8fd3c1,#a6d7ff)",

    transition: "0.4s",
  },

  progressText: {

    textAlign: "right",

    color: "#666",

    marginBottom: "25px",
  },

  questionCard: {

    background:
      "rgba(255,255,255,0.75)",

    backdropFilter: "blur(12px)",

    padding: "25px",

    borderRadius: "24px",

    marginBottom: "25px",

    boxShadow:
      "0 10px 30px rgba(0,0,0,0.05)",
  },

  questionText: {

    marginBottom: "18px",

    color: "#2e3a3f",

    fontSize: "20px",
  },

  optionsContainer: {

    display: "flex",

    flexDirection: "column",

    gap: "12px",
  },

  optionBtn: {

    border: "none",

    padding: "15px",

    borderRadius: "16px",

    cursor: "pointer",

    fontSize: "16px",

    fontWeight: "500",

    textAlign: "left",

    transition: "0.25s",

    boxShadow:
      "0 4px 12px rgba(0,0,0,0.04)",
  },

  submitBtn: {

    width: "100%",

    padding: "18px",

    border: "none",

    borderRadius: "40px",

    background:
      "linear-gradient(135deg,#8fd3c1,#a6d7ff)",

    color: "white",

    fontSize: "18px",

    fontWeight: "bold",

    cursor: "pointer",

    marginTop: "25px",

    boxShadow:
      "0 10px 25px rgba(0,0,0,0.08)",
  },

  error: {

    background: "#ffe5e5",

    color: "#d62828",

    padding: "14px",

    borderRadius: "14px",

    marginBottom: "20px",
  },
};