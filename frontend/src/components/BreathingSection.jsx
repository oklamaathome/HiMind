import React, { useEffect, useState } from "react";

const BreathingSection = () => {
  const [text, setText] = useState("Breathe In");

  useEffect(() => {
    const interval = setInterval(() => {
      setText((prev) =>
        prev === "Breathe In"
          ? "Breathe Out"
          : "Breathe In"
      );
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section style={styles.section}>
      {/* LEFT */}
      <div style={styles.left}>
        <span style={styles.badge}>
          🌿 Calm Your Mind
        </span>

        <h2 style={styles.heading}>
          Pause for a Moment.
          <br />
          Just Breathe.
        </h2>

        <p style={styles.text}>
          Sometimes healing begins with a
          single deep breath.
          Slow down, relax your shoulders,
          and give your mind a moment of peace.
        </p>
      </div>

      {/* RIGHT */}
      <div style={styles.right}>
        <div style={styles.breathContainer}>
          <div style={styles.outerCircle}></div>

          <div style={styles.middleCircle}></div>

          <div style={styles.innerCircle}>
            {text}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BreathingSection;

/* =========================
   STYLES
========================= */

const styles = {
  section: {
    minHeight: "80vh",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "80px 8%",
    gap: "50px",
    background:
      "linear-gradient(180deg,#fffdf8,#f6fffb)",
    flexWrap: "wrap",
  },

  left: {
    flex: 1,
    minWidth: "300px",
  },

  badge: {
    background: "#e6fff5",
    color: "#3d7a63",
    padding: "10px 18px",
    borderRadius: "30px",
    fontSize: "14px",
    fontWeight: "600",
  },

  heading: {
    fontSize: "clamp(2.5rem,6vw,4rem)",
    lineHeight: "1.2",
    marginTop: "25px",
    color: "#2e3a3f",
  },

  text: {
    marginTop: "20px",
    color: "#666",
    lineHeight: "1.8",
    fontSize: "18px",
    maxWidth: "550px",
  },

  right: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minWidth: "320px",
  },

  breathContainer: {
    position: "relative",
    width: "320px",
    height: "320px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  outerCircle: {
    position: "absolute",
    width: "320px",
    height: "320px",
    borderRadius: "50%",
    background:
      "rgba(166,215,255,0.15)",
    animation:
      "pulse 6s ease-in-out infinite",
  },

  middleCircle: {
    position: "absolute",
    width: "240px",
    height: "240px",
    borderRadius: "50%",
    background:
      "rgba(143,211,193,0.2)",
    animation:
      "pulse 6s ease-in-out infinite 1s",
  },

  innerCircle: {
    width: "150px",
    height: "150px",
    borderRadius: "50%",
    background:
      "linear-gradient(135deg,#8fd3c1,#a6d7ff)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    color: "white",
    fontSize: "24px",
    fontWeight: "bold",
    boxShadow:
      "0 20px 40px rgba(0,0,0,0.1)",
    animation:
      "breathe 4s ease-in-out infinite",
  },
};

/* =========================
   SAFE ANIMATION INJECTION
========================= */

if (!document.getElementById("breathing-animations")) {
  const style = document.createElement("style");

  style.id = "breathing-animations";

  style.innerHTML = `
  
  @keyframes breathe {
    0% {
      transform: scale(1);
    }

    50% {
      transform: scale(1.15);
    }

    100% {
      transform: scale(1);
    }
  }

  @keyframes pulse {
    0% {
      transform: scale(0.95);
      opacity: 0.4;
    }

    50% {
      transform: scale(1.05);
      opacity: 1;
    }

    100% {
      transform: scale(0.95);
      opacity: 0.4;
    }
  }
  `;

  document.head.appendChild(style);
}