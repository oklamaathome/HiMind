import React from "react";

const Footer = () => {
  return (
    <footer
      style={{
        backgroundColor: "#07152F", // dark navy blue
        color: "#D6D6D6",
        textAlign: "center",
        padding: "40px 20px",
        marginTop: "50px",
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      <p
        style={{
          margin: "0 0 10px 0",
          fontSize: "16px",
          fontWeight: "400",
        }}
      >
        © 2026 <strong>HiMind</strong> — Your Mental Wellness Companion 🌿
      </p>

      <p
        style={{
          margin: 0,
          fontSize: "15px",
          color: "#C0C0C0",
        }}
      >
        Designed with care for calmness, clarity, and healing
      </p>
    </footer>
  );
};

export default Footer;