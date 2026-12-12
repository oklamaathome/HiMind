import React from "react";

const Hero = ({ title, subtitle, image }) => {
  return (
    <>
      <div
        style={{
          ...styles.hero,
          backgroundImage: `url(${image})`,
        }}
      >
        <div style={styles.overlay}></div>

        <div style={styles.glow}></div>

        <div style={styles.content}>
          <h1 style={styles.title}>{title}</h1>
          <p style={styles.subtitle}>{subtitle}</p>

        
        </div>
      </div>

      <style>
        {`
          @keyframes fadeZoom {
            0% { opacity: 0; transform: scale(1.08); }
            100% { opacity: 1; transform: scale(1); }
          }

          @keyframes slideUp {
            0% { opacity: 0; transform: translateY(50px); }
            100% { opacity: 1; transform: translateY(0); }
          }

          @keyframes float {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-20px); }
            100% { transform: translateY(0px); }
          }

          @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
          }
        `}
      </style>
    </>
  );
};

export default Hero;

/* STYLES */
const styles = {
  hero: {
    height: "90vh",
    width: "100%",
    backgroundSize: "cover",
    backgroundPosition: "center",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    overflow: "hidden",
    animation: "fadeZoom 1.5s ease",
  },

  overlay: {
    position: "absolute",
    inset: 0,
    background:
      "linear-gradient(to bottom right, rgba(0, 0, 0, 0.83), rgba(0, 0, 0, 0.77))",
    zIndex: 1,
  },

  glow: {
    position: "absolute",
    width: "350px",
    height: "350px",
    borderRadius: "50%",
    background: "rgba(0, 0, 0, 0.4)",
    filter: "blur(90px)",
    top: "10%",
    right: "8%",
    animation: "float 6s ease-in-out infinite",
    zIndex: 1,
  },

  content: {
    position: "relative",
    zIndex: 2,
    textAlign: "center",
    color: "white",
    padding: "20px",
    maxWidth: "850px",
    animation: "slideUp 1.2s ease",
  },

  title: {
    fontSize: "4.5rem",
    fontWeight: "700",
    marginBottom: "20px",
    lineHeight: "1.2",
  },

  subtitle: {
    fontSize: "1.3rem",
    lineHeight: "1.8",
    marginBottom: "35px",
    color: "rgba(255,255,255,0.92)",
  },

  button: {
    padding: "14px 35px",
    border: "none",
    borderRadius: "50px",
    background: "white",
    color: "#111",
    cursor: "pointer",
    fontWeight: "600",
    animation: "pulse 3s infinite",
  },
};