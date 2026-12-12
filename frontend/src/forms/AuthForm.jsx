import { API_BASE } from "../services/api";
import React, {
  useState,
  useContext,
  useEffect,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  AuthContext,
} from "../context/AuthContext";

const AuthForm = () => {

  const navigate = useNavigate();

  const {
    login,
    isLoggedIn,
    user,
  } = useContext(AuthContext);

  const [isLogin, setIsLogin] =
    useState(true);

  const [formData, setFormData] =
    useState({
      name: "",
      email: "",
      password: "",
    });

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  /* =========================
     CLEAR MESSAGES
  ========================= */

  useEffect(() => {

    setError("");
    setSuccess("");

  }, [isLogin]);

  /* =========================
     HANDLE INPUT
  ========================= */

  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]:
        e.target.value,
    });

  };

  /* =========================
     HANDLE SUBMIT
  ========================= */

  const handleSubmit =
    async (e) => {

      e.preventDefault();

      setError("");
      setSuccess("");

      /* VALIDATION */

      if (!formData.email ||
        !formData.password) {

        setError(
          "Email and password are required"
        );

        return;
      }

      if (!isLogin &&
        !formData.name) {

        setError(
          "Please enter your name"
        );

        return;
      }

      /* NAME VALIDATION */
if (!isLogin) {

  const nameRegex =
    /^[A-Za-z]+(?:\s[A-Za-z]+)*$/;

  if (!nameRegex.test(formData.name)) {

    setError(
      "Name can contain only letters and spaces"
    );

    return;
  }
}

      /* EMAIL VALIDATION */
      if (!formData.email.includes("@")) {

        setError(
          "Email must include @"
        );

        return;
      }

      /* PASSWORD VALIDATION */
      if (formData.password.length < 4) {

        setError(
          "Password should have 4 letters"
        );

        return;
      }

      try {

        setLoading(true);

        const url = isLogin
          ? `${API_BASE}/api/auth/login`
          : `${API_BASE}/api/auth/register`;

        const response =
          await fetch(url, {

            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify(
              formData
            ),

          });

        const data =
          await response.json();

        /* FAILED */

        if (!response.ok) {

          setError(
            data.message ||
            "Something went wrong"
          );

          return;
        }

        /* LOGIN SUCCESS */

        login(data.user);

        setSuccess(
          isLogin
            ? "Login successful ✅"
            : "Account created successfully ✅"
        );

        /* CLEAR FORM */

        setFormData({
          name: "",
          email: "",
          password: "",
        });

        /* REDIRECT HOME after login / signup */
        setTimeout(() => {
          navigate("/");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }, 700);

      } catch (err) {

        setError(
          "Server error. Please try again."
        );

      } finally {

        setLoading(false);
      }

    };

  /* =========================
     GO TO DASHBOARD
  ========================= */

  const handleDashboard = () => {

    /* LIVE CHECK */

    const storedUser =
      localStorage.getItem("user");

    if (
      !isLoggedIn ||
      !user ||
      !storedUser
    ) {

      setError(
        "Please login first 🔐"
      );

      return;
    }

    navigate("/dashboard");

  };

  return (

    <div style={styles.container}>

      {/* BLOBS */}
      <div style={styles.blob1}></div>
      <div style={styles.blob2}></div>

      <div style={styles.card}>

        <div style={styles.glow}></div>

        <h2 style={styles.title}>

          {isLogin
            ? "Welcome Back 🌿"
            : "Create Account 🌸"}

        </h2>

        <p style={styles.subtitle}>

          {isLogin
            ? "Login and continue your wellness journey."
            : "Join a safe space for healing and support."}

        </p>

        {/* ERROR */}

        {error && (

          <div style={styles.error}>
            {error}
          </div>

        )}

        {/* SUCCESS */}

        {success && (

          <div style={styles.success}>
            {success}
          </div>

        )}

        <form onSubmit={handleSubmit}>

          {/* NAME */}

          {!isLogin && (

            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              style={styles.input}
            />

          )}

          {/* EMAIL */}

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            style={styles.input}
          />

          {/* PASSWORD */}

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            style={styles.input}
          />

          {/* LOGIN BUTTON */}

          <button
            type="submit"
            style={styles.button}
            disabled={loading}
          >

            {loading
              ? "Please wait..."
              : isLogin
              ? "Login"
              : "Sign Up"}

          </button>

          {/* DASHBOARD */}

          <button
            type="button"
            style={styles.dashboardBtn}
            onClick={handleDashboard}
          >
            Go To Dashboard
          </button>

        </form>

        {/* SWITCH */}

        <p
          style={styles.switchText}
          onClick={() =>
            setIsLogin(!isLogin)
          }
        >

          {isLogin
            ? "Don't have an account? Sign up"
            : "Already have an account? Login"}

        </p>

      </div>

    </div>

  );
};

export default AuthForm;

/* =========================
   STYLES
========================= */

const styles = {

  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background:
      "linear-gradient(135deg,#f8fffb,#eefaf5,#f3fbff)",
    fontFamily: "Poppins, sans-serif",
    position: "relative",
    overflow: "hidden",
    padding: "20px",
  },

  blob1: {
    position: "absolute",
    width: "350px",
    height: "350px",
    background: "#d7fff1",
    borderRadius: "50%",
    filter: "blur(90px)",
    top: "-100px",
    left: "-80px",
    animation: "floatBlob 8s ease-in-out infinite",
  },

  blob2: {
    position: "absolute",
    width: "300px",
    height: "300px",
    background: "#dcefff",
    borderRadius: "50%",
    filter: "blur(90px)",
    bottom: "-80px",
    right: "-80px",
    animation: "floatBlob2 10s ease-in-out infinite",
  },

  card: {
    width: "100%",
    maxWidth: "420px",
    padding: "40px 35px",
    background: "rgba(255,255,255,0.72)",
    backdropFilter: "blur(18px)",
    borderRadius: "28px",
    boxShadow:
      "0 15px 40px rgba(0,0,0,0.08)",
    position: "relative",
    overflow: "hidden",
    animation: "fadeUp 1s ease",
    zIndex: 2,
  },

  glow: {
    position: "absolute",
    width: "250px",
    height: "250px",
    background: "#e7fff6",
    borderRadius: "50%",
    filter: "blur(80px)",
    top: "-100px",
    right: "-100px",
    opacity: 0.7,
    animation: "pulseGlow 6s ease-in-out infinite",
  },

  title: {
    textAlign: "center",
    marginBottom: "10px",
    color: "#24343a",
    fontSize: "2rem",
    position: "relative",
    zIndex: 2,
  },

  subtitle: {
    textAlign: "center",
    color: "#607176",
    marginBottom: "28px",
    lineHeight: 1.7,
    position: "relative",
    zIndex: 2,
  },

  input: {
    width: "100%",
    padding: "15px",
    marginBottom: "15px",
    borderRadius: "14px",
    border: "1px solid #dce8e4",
    outline: "none",
    background: "rgba(255,255,255,0.8)",
    fontSize: "15px",
    transition: "0.3s",
    boxSizing: "border-box",
  },

  button: {
    width: "100%",
    padding: "15px",
    background:
      "linear-gradient(135deg,#8dddc7,#9fd6ff)",
    color: "white",
    border: "none",
    borderRadius: "14px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "15px",
    transition: "0.3s",
    boxShadow:
      "0 10px 25px rgba(141,221,199,0.35)",
  },

  dashboardBtn: {
    width: "100%",
    padding: "15px",
    marginTop: "14px",
    background: "rgba(255,255,255,0.7)",
    border: "1px solid #cfe5dd",
    color: "#2e3a3f",
    borderRadius: "14px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "15px",
  },

  error: {
    background: "#ffeaea",
    color: "#d32f2f",
    padding: "12px",
    borderRadius: "12px",
    marginBottom: "16px",
    fontSize: "14px",
    textAlign: "center",
  },

  success: {
    background: "#e8fff1",
    color: "#1b7f4c",
    padding: "12px",
    borderRadius: "12px",
    marginBottom: "16px",
    textAlign: "center",
  },

  switchText: {
    marginTop: "18px",
    textAlign: "center",
    fontSize: "14px",
    color: "#4CAF90",
    cursor: "pointer",
  },
};

/* =========================
   ANIMATIONS
========================= */

const style = document.createElement("style");

style.innerHTML = `
*{
  box-sizing:border-box;
}

input:focus{
  border:1px solid #8dddc7;
  box-shadow:0 0 0 4px rgba(141,221,199,0.15);
}

button:hover{
  transform:translateY(-3px) scale(1.01);
}

@keyframes fadeUp{
  from{
    opacity:0;
    transform:translateY(40px);
  }
  to{
    opacity:1;
    transform:translateY(0);
  }
}

@keyframes floatBlob{
  0%{
    transform:translate(0,0);
  }
  50%{
    transform:translate(40px,30px);
  }
  100%{
    transform:translate(0,0);
  }
}

@keyframes floatBlob2{
  0%{
    transform:translate(0,0);
  }
  50%{
    transform:translate(-40px,-20px);
  }
  100%{
    transform:translate(0,0);
  }
}

@keyframes pulseGlow{
  0%{
    transform:scale(1);
    opacity:0.5;
  }
  50%{
    transform:scale(1.12);
    opacity:0.8;
  }
  100%{
    transform:scale(1);
    opacity:0.5;
  }
}
`;

document.head.appendChild(style);