import { API_BASE } from "../services/api";
import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const ProfessionalLogin = () => {
  const navigate = useNavigate();

  const {
    login,
    isLoggedIn,
    user,
  } = useContext(AuthContext);

  const [isLogin, setIsLogin] = useState(true);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  /* 🌿 RESET ALERTS */
  useEffect(() => {
    setError("");
    setSuccess("");
  }, [isLogin]);

  /* 🌿 REDIRECT IF ALREADY LOGGED IN */
  useEffect(() => {
    if (
      isLoggedIn &&
      user?.role === "professional"
    ) {
      navigate("/services");
    }
  }, [isLoggedIn, user, navigate]);

  /* 🌿 INPUT HANDLER */
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  /* 🌿HANDLE SUBMIT */

const handleSubmit = async (e) => {
  e.preventDefault();

  setError("");
  setSuccess("");

  /* 🌿 BASIC VALIDATION */
  if (!formData.email || !formData.password) {
    return setError("Email and password are required 🌿");
  }

  if (!isLogin && !formData.name) {
    return setError("Please enter your full name 🌸");
  }

  /* 🚨 NAME VALIDATION */
if (!isLogin) {
  const nameRegex = /^[A-Za-z]+(?:\s[A-Za-z]+)*$/;

  if (!nameRegex.test(formData.name)) {
    return setError(
      "Name can contain only letters and spaces 🌿"
    );
  }
}

  /* 🚨 PASSWORD LENGTH CHECK */
  if (formData.password.length < 4) {
    return setError("Password must be at least 4 characters 🌿");
  }

  try {
    setLoading(true);

    const url = isLogin
      ? `${API_BASE}/api/auth/login`
      : `${API_BASE}/api/auth/register`;

    const payload = {
      ...formData,
      role: "professional",
    };

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      return setError(data.message || "Authentication failed");
    }

    const userData = {
      ...data.user,
      role: "professional",
    };

    login(userData);

    localStorage.setItem("user", JSON.stringify(userData));

    if (data.token) {
      localStorage.setItem("token", data.token);
    }

    setSuccess(
      isLogin
        ? "Login successful 🌿"
        : "Professional account created 🌸"
    );

    setFormData({
      name: "",
      email: "",
      password: "",
    });

    setTimeout(() => {
      navigate("/services");
    }, 1200);

  } catch (err) {
    setError("Server connection failed ❌");
  } finally {
    setLoading(false);
  }
};     

  return (
    <div style={styles.container}>

      {/* 🌈 BACKGROUND BLOBS */}
      <div style={styles.blob1}></div>
      <div style={styles.blob2}></div>
      <div style={styles.blob3}></div>

      {/* 🌿 CARD */}
      <div style={styles.card}>

        <div style={styles.glow}></div>

        {/* 🌿 TOP */}
        <div style={styles.topSection}>
          <div style={styles.iconWrap}>
            👩‍⚕️
          </div>

          <h1 style={styles.title}>
            Professional Portal
          </h1>

          <p style={styles.subtitle}>
            {isLogin
              ? "Welcome back. Continue helping people heal with calm and compassion."
              : "Create your professional therapy account and start offering services."}
          </p>
        </div>

        {/* 🌿 ALERTS */}
        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        {success && (
          <div style={styles.success}>
            {success}
          </div>
        )}

        {/* 🌿 FORM */}
        <form onSubmit={handleSubmit}>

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

          <input
            type="email"
            name="email"
            placeholder="Professional Email"
            value={formData.email}
            onChange={handleChange}
            style={styles.input}
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            style={styles.input}
          />

          {/* 🌿 SUBMIT */}
          <button
            type="submit"
            style={styles.button}
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isLogin
              ? "🌿 Login as Professional"
              : "✨ Create Professional Account"}
          </button>

        </form>

        {/* 🌿 SWITCH */}
        <div style={styles.switchContainer}>
          <p style={styles.switchText}>
            {isLogin
              ? "New professional?"
              : "Already registered?"}
          </p>

          <button
            onClick={() =>
              setIsLogin(!isLogin)
            }
            style={styles.switchBtn}
          >
            {isLogin
              ? "Create Account"
              : "Login Instead"}
          </button>
        </div>

        

        

      </div>
    </div>
  );
};

export default ProfessionalLogin;

/* 🎨 STYLES */

const styles = {

  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    overflow: "hidden",
    padding: "40px 20px",
    background:
      "linear-gradient(135deg,#f8fffb,#eef8ff,#fffdf8)",
    fontFamily: "Poppins, sans-serif",
  },

  /* 🌈 BLOBS */

  blob1: {
    position: "absolute",
    width: "350px",
    height: "350px",
    background: "#d8fff1",
    borderRadius: "50%",
    filter: "blur(100px)",
    top: "-100px",
    left: "-120px",
    animation: "float 10s ease-in-out infinite",
  },

  blob2: {
    position: "absolute",
    width: "300px",
    height: "300px",
    background: "#dfefff",
    borderRadius: "50%",
    filter: "blur(100px)",
    bottom: "-100px",
    right: "-100px",
    animation: "float 8s ease-in-out infinite",
  },

  blob3: {
    position: "absolute",
    width: "250px",
    height: "250px",
    background: "#fff0d9",
    borderRadius: "50%",
    filter: "blur(90px)",
    top: "40%",
    left: "60%",
    animation: "float 12s ease-in-out infinite",
  },

  /* 🌿 CARD */

  card: {
    width: "100%",
    maxWidth: "500px",
    position: "relative",
    zIndex: 2,

    background:
      "rgba(255,255,255,0.72)",

    backdropFilter: "blur(22px)",

    border:
      "1px solid rgba(255,255,255,0.45)",

    borderRadius: "35px",

    padding: "45px",

    boxShadow:
      "0 25px 60px rgba(0,0,0,0.08)",

    overflow: "hidden",

    animation:
      "fadeUp 0.8s ease",
  },

  glow: {
    position: "absolute",
    width: "260px",
    height: "260px",
    borderRadius: "50%",
    background: "#e9fff5",
    filter: "blur(90px)",
    top: "-120px",
    right: "-120px",
  },

  /* 🌿 TOP */

  topSection: {
    textAlign: "center",
    marginBottom: "25px",
    position: "relative",
    zIndex: 2,
  },

  iconWrap: {
    width: "90px",
    height: "90px",
    margin: "0 auto 18px",
    borderRadius: "50%",

    display: "flex",
    alignItems: "center",
    justifyContent: "center",

    fontSize: "38px",

    background:
      "linear-gradient(135deg,#dffaf1,#e8f3ff)",

    boxShadow:
      "0 10px 30px rgba(0,0,0,0.05)",
  },

  title: {
    fontSize: "34px",
    color: "#24343a",
    marginBottom: "10px",
    fontWeight: "700",
  },

  subtitle: {
    color: "#607176",
    lineHeight: "1.8",
    fontSize: "15px",
  },

  /* 🌿 ALERTS */

  error: {
    padding: "12px",
    borderRadius: "14px",
    background: "#ffeaea",
    color: "#d32f2f",
    marginBottom: "15px",
    textAlign: "center",
    fontWeight: "500",
  },

  success: {
    padding: "12px",
    borderRadius: "14px",
    background: "#e8fff1",
    color: "#1b7f4c",
    marginBottom: "15px",
    textAlign: "center",
    fontWeight: "500",
  },

  /* 🌿 INPUT */

  input: {
    width: "100%",
    padding: "16px",
    marginBottom: "14px",

    borderRadius: "16px",

    border:
      "1px solid rgba(0,0,0,0.08)",

    background:
      "rgba(255,255,255,0.8)",

    outline: "none",

    fontSize: "15px",

    transition: "0.3s ease",
  },

  /* 🌿 BUTTON */

  button: {
    width: "100%",
    padding: "16px",
    marginTop: "10px",

    border: "none",
    borderRadius: "16px",

    background:
      "linear-gradient(135deg,#8fd3c1,#a6d7ff)",

    color: "white",

    fontWeight: "700",
    fontSize: "15px",

    cursor: "pointer",

    boxShadow:
      "0 12px 30px rgba(143,211,193,0.35)",

    transition: "0.3s ease",
  },

  /* 🌿 SWITCH */

  switchContainer: {
    marginTop: "25px",
    textAlign: "center",
  },

  switchText: {
    color: "#607176",
    marginBottom: "10px",
  },

  switchBtn: {
    border: "none",
    background: "transparent",
    color: "#4CAF90",
    fontWeight: "600",
    cursor: "pointer",
    fontSize: "15px",
  },

  /* 🌿 FEATURES */

  features: {
    marginTop: "30px",
    display: "flex",
    gap: "12px",
    justifyContent: "center",
    flexWrap: "wrap",
  },

  featureCard: {
    padding: "12px 16px",
    borderRadius: "18px",

    background:
      "rgba(255,255,255,0.7)",

    border:
      "1px solid rgba(0,0,0,0.05)",

    display: "flex",
    alignItems: "center",
    gap: "8px",

    fontSize: "14px",

    boxShadow:
      "0 8px 20px rgba(0,0,0,0.04)",
  },

  featureText: {
    color: "#2e3a3f",
    fontWeight: "500",
  },
};

/* 🌟 GLOBAL ANIMATIONS */

const style = document.createElement("style");

style.innerHTML = `

@keyframes fadeUp{
  from{
    opacity:0;
    transform:translateY(30px);
  }
  to{
    opacity:1;
    transform:translateY(0);
  }
}

@keyframes float{
  0%{
    transform:translateY(0px);
  }
  50%{
    transform:translateY(-20px);
  }
  100%{
    transform:translateY(0px);
  }
}

input:focus{
  border-color:#8fd3c1 !important;
  box-shadow:0 0 0 4px rgba(143,211,193,0.15);
}

button:hover{
  transform:translateY(-2px);
  opacity:0.95;
}

`;

document.head.appendChild(style);