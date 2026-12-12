import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Hero from "../../components/Hero";

const ptsdBlogs = [
  {
    id: 1,
    title: "Understanding PTSD",
    desc: "Learn how trauma affects mental and emotional health.",
    slug: "understanding-ptsd",
  },
  {
    id: 2,
    title: "PTSD Symptoms",
    desc: "Discover common PTSD symptoms and emotional triggers.",
    slug: "ptsd-symptoms",
  },
];

const PTSD = () => {
  const navigate = useNavigate();
  const gridRef = useRef(null);

  // scroll animation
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

    const items = gridRef.current?.querySelectorAll(".animate") || [];
    items.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  // mouse tilt
  const handleMouseMove = (e, index) => {
    const card = document.getElementById(`ptsd-card-${index}`);
    if (!card) return;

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
    const card = document.getElementById(`ptsd-card-${index}`);
    if (!card) return;

    card.style.transform =
      "perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)";
  };

  return (
    <div style={styles.container}>
      
      {/* HERO WRAPPER FIX */}
      <div style={styles.heroWrapper}>
        <Hero
          title="PTSD Awareness 🌿"
          subtitle="Understand trauma and learn ways to heal emotionally."
          image="https://images.unsplash.com/photo-1493836512294-502baa1986e2"
        />
      </div>

      {/* CARDS */}
      <div style={styles.grid} ref={gridRef}>
        {ptsdBlogs.map((blog, index) => (
          <div
            key={blog.id}
            id={`ptsd-card-${index}`}
            className="animate card"
            style={styles.card}
            onMouseMove={(e) => handleMouseMove(e, index)}
            onMouseLeave={() => resetTilt(index)}
            onClick={() => navigate(`/blog/${blog.slug}`)}
          >
            <h2>{blog.title}</h2>

            <p style={{ color: "#555", fontSize: "14px" }}>
              {blog.desc}
            </p>

            <button style={styles.button}>Read Blog</button>
          </div>
        ))}
      </div>

      {/* ANIMATIONS */}
      <style>
        {`
          .animate {
            opacity: 0;
            transform: translateY(50px);
            transition: all 0.6s ease;
          }

          .animate.show {
            opacity: 1;
            transform: translateY(0);
          }

          .card {
            transition: transform 0.15s ease;
            border-radius: 12px;
          }

          .card:hover {
            box-shadow: 0 0 20px rgba(0,255,255,0.3);
          }
        `}
      </style>
    </div>
  );
};

export default PTSD;

/* STYLES */
const styles = {
  container: {
    fontFamily: "Poppins, sans-serif",
    backgroundColor: "#f7f9fb",
    minHeight: "100vh",
  },

  heroWrapper: {
    position: "relative",
    zIndex: 10,
  },

  grid: {
    position: "relative",
    zIndex: 1,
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