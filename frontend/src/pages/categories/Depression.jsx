import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Hero from "../../components/Hero";

const depressionBlogs = [
  {
    id: 1,
    title: "Understanding Depression",
    desc: "Learn what depression is and how it affects emotions and daily life.",
    slug: "understanding-depression",
  },
  {
    id: 2,
    title: "Depression Symptoms",
    desc: "Discover common emotional and physical symptoms of depression.",
    slug: "depression-symptoms",
  },
];

const Depression = () => {
  const navigate = useNavigate();
  const gridRef = useRef(null);

  // 🔥 scroll animation (repeatable)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("show");
          } else {
            entry.target.classList.remove("show");
          }
        });
      },
      { threshold: 0.2 }
    );

    const items = gridRef.current.querySelectorAll(".animate");
    items.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  // 🔥 mouse tilt
  const handleMouseMove = (e, index) => {
    const card = document.getElementById(`dep-card-${index}`);
    const rect = card.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = (y - centerY) / 18;
    const rotateY = (centerX - x) / 18;

    card.style.transform = `
      perspective(1000px)
      rotateX(${rotateX}deg)
      rotateY(${rotateY}deg)
      scale(1.04)
    `;
  };

  const resetTilt = (index) => {
    const card = document.getElementById(`dep-card-${index}`);
    card.style.transform =
      "perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)";
  };

  return (
    <div style={styles.container}>
      {/* HERO COMPONENT */}
      <Hero
        title="Depression Awareness 🌿"
        subtitle="Explore depression-related topics and improve emotional well-being."
        image="https://images.unsplash.com/photo-1493836512294-502baa1986e2"
      />

      {/* CARDS */}
      <div style={styles.grid} ref={gridRef}>
        {depressionBlogs.map((blog, index) => (
          <div
            key={blog.id}
            id={`dep-card-${index}`}
            className="animate card"
            style={styles.card}
            onMouseMove={(e) => handleMouseMove(e, index)}
            onMouseLeave={() => resetTilt(index)}
            onClick={() => navigate(`/blog/${blog.slug}`)}
          >
            <h2 style={{ marginBottom: "10px" }}>{blog.title}</h2>

            <p style={{ color: "#555", fontSize: "14px" }}>
              {blog.desc}
            </p>

            <button style={styles.button}>
              Read Blog
            </button>
          </div>
        ))}
      </div>

      {/* CSS */}
      <style>
        {`
          /* scroll animation */
          .animate {
            opacity: 0;
            transform: translateY(60px);
            transition: all 0.10s ease;
          }

          .animate.show {
            opacity: 1;
            transform: translateY(0);
          }

          /* card base */
          .card {
            position: relative;
            transform-style: preserve-3d;
            transition: transform 0.15s ease;
            border-radius: 12px;
            z-index: 1;
          }

          /* 🔥 glow border */
          .card::before {
            content: "";
            position: absolute;
            inset: -2px;
            border-radius: 14px;
            background: linear-gradient(
              45deg,
              #00f5ff,
              #5fbdb0,
              #8a2be2,
              #00f5ff
            );
            background-size: 300% 300%;
            opacity: 0;
            transition: opacity 0.4s ease;
            filter: blur(6px);
            z-index: -1;
            animation: glowMove 4s linear infinite;
          }

          .card:hover::before {
            opacity: 1;
          }

          .card::after {
            content: "";
            position: absolute;
            inset: 0;
            background: white;
            border-radius: 12px;
            z-index: -1;
          }

          @keyframes glowMove {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
        `}
      </style>
    </div>
  );
};

export default Depression;

/* 🎨 STYLES */
const styles = {
  container: {
    fontFamily: "Poppins, sans-serif",
    backgroundColor: "#f7f9fb",
    minHeight: "100vh",
  },

  grid: {
    display: "flex",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: "20px",
    padding: "40px 20px",
  },

  card: {
    width: "260px",
    background: "white",
    padding: "20px",
    textAlign: "center",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    borderRadius: "12px",
  },

  button: {
    marginTop: "15px",
    padding: "10px 16px",
    borderRadius: "20px",
     border: "none",
     boxShadow:
      "0 12px 30px rgba(141,221,199,0.35)",

    background:
      "linear-gradient(135deg,#8dddc7,#9fd6ff)",
    color: "white",
    cursor: "pointer",
  },
};