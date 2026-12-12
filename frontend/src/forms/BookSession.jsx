import { API_BASE } from "../services/api";
import React, {
  useState,
  useContext,
  useEffect,
} from "react";

import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const BookSession = () => {
  const { user } = useContext(AuthContext);

  const navigate = useNavigate();

  /* =========================
     STATES
  ========================= */

  const [form, setForm] = useState({
    age: "",
    sessionType: "",
    totalDays: "",
    startDate: "",
    preferredTime: "",
    paymentMethod: "",
    notes: "",
  });

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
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
     HANDLE INPUT
  ========================= */

  const handleChange = (e) => {
    setForm({
      ...form,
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

if (
  !form.age ||
  !form.sessionType ||
  !form.totalDays ||
  !form.startDate ||
  !form.preferredTime ||
  !form.paymentMethod
) {
  return setError(
    "Please fill all required fields 🌿"
  );
}

if (Number(form.age) < 12) {
  return setError(
    "Age must be 12 years or above."
  );
}


    try {
      setLoading(true);

      const payload = {
        ...form,
        userEmail: user?.email,
      };

      const response = await fetch(
        `${API_BASE}/api/sessions`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify(
            payload
          ),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        return setError(
          data.message ||
            "Booking failed"
        );
      }

      /* SUCCESS */

      setSuccess(true);

      /* RESET FORM */

      setForm({
        age: "",
        sessionType: "",
        totalDays: "",
        startDate: "",
        preferredTime: "",
        paymentMethod: "",
        notes: "",
      });
    } catch (err) {
      setError(
        "Server error. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     LOGIN REQUIRED SCREEN
  ========================= */

  if (!user) {
    return (
      <div style={styles.page}>
        <div style={styles.loginCard}>
          <h1 style={styles.loginTitle}>
            🔐 Login Required
          </h1>

          <p style={styles.loginText}>
            You need to login before
            booking a therapy session 🌿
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

  if (success) {
    return (
      <div style={styles.page}>
        <div style={styles.successCard}>
          <div style={styles.check}>
            ✓
          </div>

          <h1 style={styles.successTitle}>
            Session Booked 🌿
          </h1>

          <p style={styles.successText}>
            Your therapy session has
            been booked successfully.
          </p>

          <button
            style={styles.doneBtn}
            onClick={() =>
              setSuccess(false)
            }
          >
            Book Another Session
          </button>
        </div>
      </div>
    );
  }

  /* =========================
     MAIN FORM
  ========================= */

  return (
    <div style={styles.page}>
      {/* BACKGROUND BLOBS */}

      <div style={styles.blob1}></div>
      <div style={styles.blob2}></div>

      {/* CARD */}

      <div style={styles.card}>
        <div style={styles.glow}></div>

        <h1 style={styles.title}>
          🌿 Book Therapy Session
        </h1>

        <p style={styles.subtitle}>
          Begin your healing journey
          with calm and compassionate
          support.
        </p>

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
  value={form.age}
  onChange={handleChange}
  min="12"
  max="120"
  style={styles.input}
/>

          {/* SESSION TYPE */}

          <select
            name="sessionType"
            value={form.sessionType}
            onChange={handleChange}
            style={styles.input}
          >
            <option value="">
              Select Therapy Type
            </option>

            <option>
              CBT Therapy
            </option>

            <option>
              Trauma Therapy
            </option>

            <option>
              Anxiety Therapy
            </option>

            <option>
              Depression Therapy
            </option>

            <option>
              Stress Management
            </option>

            <option>
              Relationship Therapy
            </option>
          </select>

          {/* TOTAL DAYS */}

          <select
            name="totalDays"
            value={form.totalDays}
            onChange={handleChange}
            style={styles.input}
          >
            <option value="">
              Select Duration
            </option>

            <option value="7">
              7 Days
            </option>

            <option value="14">
              14 Days
            </option>

            <option value="30">
              30 Days
            </option>
          </select>

          {/* DATE */}

          <input
            type="date"
            name="startDate"
            value={form.startDate}
            onChange={handleChange}
            style={styles.input}
          />

          {/* TIME */}

          <input
            type="time"
            name="preferredTime"
            value={
              form.preferredTime
            }
            onChange={handleChange}
            style={styles.input}
          />

          {/* PAYMENT */}

          <select
            name="paymentMethod"
            value={
              form.paymentMethod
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

          {/* NOTES */}

          <textarea
            name="notes"
            placeholder="Additional notes (optional)"
            value={form.notes}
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
              : "Book Session 🌿"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookSession;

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
    position: "relative",
    overflow: "hidden",
    fontFamily: "Poppins, sans-serif",
  },

  /* BLOBS */

  blob1: {
    position: "absolute",
    width: "350px",
    height: "350px",
    background: "#dffcf3",
    borderRadius: "50%",
    filter: "blur(100px)",
    top: "-120px",
    left: "-100px",
  },

  blob2: {
    position: "absolute",
    width: "350px",
    height: "350px",
    background: "#dcefff",
    borderRadius: "50%",
    filter: "blur(100px)",
    bottom: "-120px",
    right: "-100px",
  },

  /* MAIN CARD */

  card: {
    width: "100%",
    maxWidth: "520px",
    padding: "45px",
    borderRadius: "32px",
    background:
      "rgba(255,255,255,0.72)",
    backdropFilter: "blur(18px)",
    boxShadow:
      "0 20px 50px rgba(0,0,0,0.08)",
    position: "relative",
    zIndex: 2,
  },

  glow: {
    position: "absolute",
    width: "250px",
    height: "250px",
    background: "#effff7",
    borderRadius: "50%",
    filter: "blur(90px)",
    top: "-100px",
    right: "-100px",
  },

  title: {
    textAlign: "center",
    fontSize: "34px",
    color: "#24343a",
    marginBottom: "10px",
  },

  subtitle: {
    textAlign: "center",
    color: "#607176",
    marginBottom: "28px",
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
      "rgba(255,255,255,0.9)",
    fontSize: "15px",
  },

  textarea: {
    width: "100%",
    height: "110px",
    padding: "15px",
    borderRadius: "16px",
    border:
      "1px solid #dce8e4",
    outline: "none",
    resize: "none",
    marginBottom: "15px",
    background:
      "rgba(255,255,255,0.9)",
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
    boxShadow:
      "0 10px 25px rgba(141,221,199,0.35)",
  },

  error: {
    background: "#ffeaea",
    color: "#d32f2f",
    padding: "12px",
    borderRadius: "12px",
    marginBottom: "15px",
    textAlign: "center",
  },

  /* LOGIN REQUIRED */

  loginCard: {
    width: "100%",
    maxWidth: "450px",
    background:
      "rgba(255,255,255,0.75)",
    backdropFilter: "blur(18px)",
    padding: "45px",
    borderRadius: "30px",
    textAlign: "center",
    boxShadow:
      "0 20px 50px rgba(0,0,0,0.08)",
  },

  loginTitle: {
    color: "#24343a",
    marginBottom: "15px",
  },

  loginText: {
    color: "#607176",
    lineHeight: "1.7",
    marginBottom: "25px",
  },

  loginBtn: {
    padding: "14px 25px",
    borderRadius: "16px",
    border: "none",
    background:
      "linear-gradient(135deg,#8dddc7,#9fd6ff)",
    color: "white",
    fontWeight: "600",
    cursor: "pointer",
  },

  /* SUCCESS */

  successCard: {
    width: "100%",
    maxWidth: "520px",
    padding: "50px",
    borderRadius: "32px",
    textAlign: "center",
    background:
      "rgba(255,255,255,0.8)",
    backdropFilter: "blur(18px)",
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