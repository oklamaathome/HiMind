import { API_BASE } from "../services/api";
// BookConsultation.jsx

import React, {
  useState,
  useEffect,
} from "react";

import { useNavigate } from "react-router-dom";

const BookConsultation = () => {
  const navigate = useNavigate();

  /* =========================
     USER
  ========================= */

  const user = JSON.parse(
    localStorage.getItem("user")
  );

  /* =========================
     STATES
  ========================= */

  const [formData, setFormData] =
    useState({
      age: "",
      concern: "",
      date: "",
      time: "",
      paymentMethod: "",
      message: "",
    });

  const [loading, setLoading] =
    useState(false);

  const [success, setSuccess] =
    useState("");

  const [error, setError] =
    useState("");

  const [showSuccess, setShowSuccess] =
    useState(false);

  /* =========================
     LOGIN CHECK
  ========================= */

  useEffect(() => {
    if (!user) {
      setTimeout(() => {
        navigate("/auth");
      }, 2500);
    }
  }, [user, navigate]);

  /* =========================
     INPUT
  ========================= */

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]:
        e.target.value,
    });
  };

  /* =========================
     SUBMIT
  ========================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    /* VALIDATION */

    if (
      !formData.age ||
      !formData.concern ||
      !formData.date ||
      !formData.time ||
      !formData.paymentMethod
    ) {
      return setError(
        "Please fill all required fields 🌿"
      );
    }
    const ageNum = Number(formData.age);

if (isNaN(ageNum)) {
  return setError("Please enter a valid age 🌿");
}

if (ageNum < 12 || ageNum > 100) {
  return setError(
    "Age must be between 12 and 100 to book consultation 🌿"
  );
}

    try {
      setLoading(true);

      const consultationData = {
        ...formData,
        userEmail: user?.email,
      };

      /* SAVE TO LOCAL STORAGE */

      const previous =
        JSON.parse(
          localStorage.getItem(
            "consultations"
          )
        ) || [];

      localStorage.setItem(
        "consultations",

        JSON.stringify([
          ...previous,
          consultationData,
        ])
      );

      /* SAVE TO BACKEND */

      const response = await fetch(
        `${API_BASE}/api/consultations`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify(
            consultationData
          ),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        return setError(
          data.message ||
            "Failed to book consultation"
        );
      }

      /* SUCCESS */

      setSuccess(
        "Consultation booked successfully 🌸"
      );

      setShowSuccess(true);

      /* RESET */

      setFormData({
        age: "",
        concern: "",
        date: "",
        time: "",
        paymentMethod: "",
        message: "",
      });
    } catch (err) {
      setError(
        "Server error. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     NOT LOGGED IN
  ========================= */

  if (!user) {
    return (
      <div style={styles.page}>
        <div style={styles.authCard}>
          <div style={styles.glow}></div>

          <h1 style={styles.authTitle}>
            🔐 Login Required
          </h1>

          <p style={styles.authText}>
            You must login before booking
            a consultation session 🌿
          </p>

          <button
            style={styles.loginBtn}
            onClick={() =>
              navigate("/auth")
            }
          >
            Go To Login
          </button>
        </div>
      </div>
    );
  }

  /* =========================
     SUCCESS SCREEN
  ========================= */

  if (showSuccess) {
    return (
      <div style={styles.page}>
        <div style={styles.successCard}>
          <div style={styles.check}>
            ✓
          </div>

          <h1 style={styles.successTitle}>
            Consultation Booked 🌿
          </h1>

          <p style={styles.successText}>
            Your mental wellness session
            has been booked successfully.
          </p>

          <button
            style={styles.doneBtn}
            onClick={() =>
              setShowSuccess(false)
            }
          >
            Book Another Consultation
          </button>
        </div>
      </div>
    );
  }

  /* =========================
     FORM
  ========================= */

  return (
    <div style={styles.page}>
      {/* BLOBS */}

      <div style={styles.blob1}></div>
      <div style={styles.blob2}></div>

      {/* CARD */}

      <div style={styles.card}>
        <div style={styles.glow}></div>

        <h1 style={styles.title}>
          🌿 Book Consultation
        </h1>

        <p style={styles.subtitle}>
          Calm, safe, and supportive
          mental wellness sessions.
        </p>

        {/* SUCCESS */}

        {success && (
          <div style={styles.success}>
            {success}
          </div>
        )}

        {/* ERROR */}

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        {/* FORM */}

        <form onSubmit={handleSubmit}>
          {/* AGE */}

          <input
  type="number"
  name="age"
  placeholder="Your Age"
  value={formData.age}
  onChange={handleChange}
  style={styles.input}

  min="12"
  max="100"

  onKeyDown={(e) => {
    if (e.key === "-" || e.key === "e") {
      e.preventDefault();
    }
  }}
/>

          {/* CONCERN */}

          <select
            name="concern"
            value={formData.concern}
            onChange={handleChange}
            style={styles.input}
          >
            <option value="">
              Select Mental Health Concern
            </option>

            <option>
              Anxiety
            </option>

            <option>
              Depression
            </option>

            <option>
              Stress & Burnout
            </option>

            <option>
              Trauma
            </option>

            <option>
              Panic Attacks
            </option>

            <option>
              Relationship Issues
            </option>

            <option>
              Self Esteem
            </option>
          </select>

          {/* DATE */}

          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            style={styles.input}
          />

          {/* TIME */}

          <input
            type="time"
            name="time"
            value={formData.time}
            onChange={handleChange}
            style={styles.input}
          />

          {/* PAYMENT */}

          <select
            name="paymentMethod"
            value={
              formData.paymentMethod
            }
            onChange={handleChange}
            style={styles.input}
          >
            <option value="">
              Select Payment Method
            </option>

            <option>
              Easypaisa
            </option>

            <option>
              JazzCash
            </option>

            <option>
              Credit / Debit Card
            </option>

            <option>
              Bank Transfer
            </option>
          </select>

          {/* MESSAGE */}

          <textarea
            name="message"
            placeholder="Additional message (optional)"
            value={formData.message}
            onChange={handleChange}
            style={styles.textarea}
          />

          {/* BUTTON */}

          <button
            type="submit"
            style={styles.button}
            disabled={loading}
          >
            {loading
              ? "Booking..."
              : "Book Consultation 🌿"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookConsultation;

/* =========================
   STYLES
========================= */

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background:
      "linear-gradient(135deg,#f8fffb,#eefaf5,#f3fbff)",
    padding: "40px",
    fontFamily: "Poppins, sans-serif",
    overflow: "hidden",
    position: "relative",
  },

  /* BLOBS */

  blob1: {
    position: "absolute",
    width: "320px",
    height: "320px",
    background: "#d7fff1",
    borderRadius: "50%",
    filter: "blur(90px)",
    top: "-100px",
    left: "-80px",
  },

  blob2: {
    position: "absolute",
    width: "320px",
    height: "320px",
    background: "#dcefff",
    borderRadius: "50%",
    filter: "blur(90px)",
    bottom: "-80px",
    right: "-80px",
  },

  /* MAIN CARD */

  card: {
    width: "100%",
    maxWidth: "520px",
    padding: "45px",
    background:
      "rgba(255,255,255,0.75)",
    backdropFilter: "blur(18px)",
    borderRadius: "32px",
    boxShadow:
      "0 20px 50px rgba(0,0,0,0.08)",
    position: "relative",
    animation:
      "fadeUp 0.8s ease",
  },

  glow: {
    position: "absolute",
    width: "240px",
    height: "240px",
    background: "#e8fff7",
    borderRadius: "50%",
    filter: "blur(90px)",
    top: "-100px",
    right: "-100px",
  },

  title: {
    textAlign: "center",
    fontSize: "32px",
    color: "#24343a",
    marginBottom: "10px",
    position: "relative",
  },

  subtitle: {
    textAlign: "center",
    color: "#607176",
    marginBottom: "28px",
    position: "relative",
    lineHeight: "1.7",
  },

  input: {
    width: "100%",
    padding: "15px",
    marginBottom: "15px",
    borderRadius: "16px",
    border:
      "1px solid #dce8e4",
    outline: "none",
    background:
      "rgba(255,255,255,0.8)",
    fontSize: "15px",
  },

  textarea: {
    width: "100%",
    height: "110px",
    padding: "15px",
    marginBottom: "15px",
    borderRadius: "16px",
    border:
      "1px solid #dce8e4",
    outline: "none",
    resize: "none",
    background:
      "rgba(255,255,255,0.8)",
    fontSize: "15px",
  },

  button: {
    width: "100%",
    padding: "15px",
    borderRadius: "16px",
    border: "none",
    background:
      "linear-gradient(135deg,#8dddc7,#9fd6ff)",
    color: "white",
    fontWeight: "600",
    cursor: "pointer",
    fontSize: "16px",
    marginTop: "5px",
    boxShadow:
      "0 10px 25px rgba(141,221,199,0.35)",
  },

  /* ALERTS */

  error: {
    background: "#ffeaea",
    color: "#d32f2f",
    padding: "12px",
    borderRadius: "12px",
    marginBottom: "15px",
    textAlign: "center",
  },

  success: {
    background: "#e8fff1",
    color: "#1b7f4c",
    padding: "12px",
    borderRadius: "12px",
    marginBottom: "15px",
    textAlign: "center",
  },

  /* LOGIN REQUIRED */

  authCard: {
    width: "100%",
    maxWidth: "480px",
    padding: "45px",
    borderRadius: "32px",
    background:
      "rgba(255,255,255,0.75)",
    backdropFilter: "blur(18px)",
    textAlign: "center",
    position: "relative",
    boxShadow:
      "0 20px 50px rgba(0,0,0,0.08)",
  },

  authTitle: {
    color: "#24343a",
    marginBottom: "15px",
  },

  authText: {
    color: "#607176",
    marginBottom: "25px",
    lineHeight: "1.7",
  },

  loginBtn: {
    padding: "14px 25px",
    borderRadius: "16px",
    border: "none",
    background:
      "linear-gradient(135deg,#8dddc7,#9fd6ff)",
    color: "white",
    cursor: "pointer",
    fontWeight: "600",
  },

  /* SUCCESS SCREEN */

  successCard: {
    width: "100%",
    maxWidth: "520px",
    background:
      "rgba(255,255,255,0.8)",
    backdropFilter: "blur(18px)",
    padding: "50px",
    borderRadius: "32px",
    textAlign: "center",
    boxShadow:
      "0 20px 50px rgba(0,0,0,0.08)",
  },

  check: {
    width: "90px",
    height: "90px",
    borderRadius: "50%",
    background:
      "linear-gradient(135deg,#8dddc7,#9fd6ff)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    color: "white",
    fontSize: "42px",
    margin: "0 auto 20px",
  },

  successTitle: {
    color: "#24343a",
    marginBottom: "15px",
  },

  successText: {
    color: "#607176",
    lineHeight: "1.7",
    marginBottom: "25px",
  },

  doneBtn: {
    padding: "14px 24px",
    borderRadius: "16px",
    border: "none",
    background:
      "linear-gradient(135deg,#8dddc7,#9fd6ff)",
    color: "white",
    fontWeight: "600",
    cursor: "pointer",
  },
};