import React from "react";
import { Link } from "react-router-dom";
import tests from "../tests/data/tests";
import "../styles/test.css";
import Hero from "../components/Hero";

const Test = () => {
  const heroImages = [
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1400",
    "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?q=80&w=1400",
    "https://dhs.lacounty.gov/wp-content/uploads/2022/05/Mental-Health-Month-Logo.jpg",
  ];

  return (
    <div style={styles.page}>

      {/* HERO SECTION */}
      <section style={styles.hero}>

        <div style={styles.overlay}></div>

        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>
            Mental Health Self-Assessments
          </h1>

          <p style={styles.heroText}>
            Discover insights about your emotional well-being through
            calming, guided mental health assessments.
          </p>
        </div>

        {/* SLIDING IMAGES */}
        <div style={styles.slider}>
          {heroImages.map((img, index) => (
            <img
              key={index}
              src={img}
              alt="mental health"
              style={{
                ...styles.heroImage,
                animationDelay: `${index * 5}s`,
              }}
            />
          ))}
        </div>

      </section>

      {/* TEST SECTION */}
      <section style={styles.testSection}>

        <h2 style={styles.sectionTitle}>
          Explore Mental Health Tests
        </h2>

        <div style={styles.grid}>
          {tests.map((test) => (
            <div key={test.id} style={styles.card}>

              <div style={styles.cardGlow}></div>

              <h2 style={styles.cardTitle}>
                {test.title}
              </h2>

              <p style={styles.cardText}>
                {test.description}
              </p>

              <p style={styles.questionCount}>
                {test.questions.length} Questions
              </p>

              <Link to={`/test/${test.id}`}>
                <button style={styles.button}>
                  Take Test
                </button>
              </Link>

            </div>
          ))}
        </div>

      </section>

    </div>
  );
};

export default Test;

const styles = {

  page: {
    background: "#eef7f4",
    minHeight: "100vh",
    fontFamily: "Arial",
    overflowX: "hidden",
  },

  // HERO
  hero: {
    position: "relative",
    height: "85vh",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  overlay: {
    position: "absolute",
    inset: 0,
    background:
      "linear-gradient(rgba(15,40,35,0.55), rgba(15,40,35,0.55))",
    zIndex: 2,
  },

  slider: {
    position: "absolute",
    width: "100%",
    height: "100%",
    overflow: "hidden",
  },

  heroImage: {
    position: "absolute",
    width: "100%",
    height: "100%",
    objectFit: "cover",
    opacity: 0,
    animation: "fadeSlide 15s infinite",
  },

  heroContent: {
    position: "relative",
    zIndex: 3,
    textAlign: "center",
    color: "white",
    padding: "20px",
    maxWidth: "800px",
  },

  heroTitle: {
    fontSize: "4rem",
    marginBottom: "20px",
    animation: "slideDown 1s ease",
  },

  heroText: {
    fontSize: "1.2rem",
    lineHeight: "1.8",
    marginBottom: "30px",
    animation: "fadeIn 2s ease",
  },

  searchContainer: {
    display: "flex",
    justifyContent: "center",
  },

  searchInput: {
    width: "70%",
    maxWidth: "500px",
    padding: "16px",
    borderRadius: "40px",
    border: "none",
    outline: "none",
    fontSize: "1rem",
    boxShadow: "0 5px 20px rgba(0,0,0,0.2)",
  },

  // TESTS
  testSection: {
    padding: "80px 8%",
  },

  sectionTitle: {
    textAlign: "center",
    fontSize: "2.7rem",
    color: "#23423a",
    marginBottom: "50px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px,1fr))",
    gap: "35px",
  },

  card: {
    background: "rgba(255,255,255,0.7)",
  backdropFilter: "blur(12px)",

  border: "1px solid rgba(255,255,255,0.3)",

  borderRadius: "24px",

  padding: "24px",

  boxShadow:
    "0 8px 32px rgba(31,38,135,0.08)",

  transition: "0.3s",

  
  
  },

  cardGlow: {
    position: "absolute",
    width: "150px",
    height: "150px",
    background: "rgba(125, 207, 180, 0.15)",
    borderRadius: "50%",
    top: "-40px",
    right: "-40px",
  },

  cardTitle: {
    fontSize: "1.7rem",
    color: "#23423a",
    marginBottom: "15px",
  },

  cardText: {
    color: "#56736c",
    lineHeight: "1.7",
    marginBottom: "15px",
  },

  questionCount: {
    color: "#4CAF90",
    fontWeight: "bold",
    marginBottom: "20px",
  },

  button: {
    padding: "14px 28px",
    border: "none",
    borderRadius: "40px",
    fontSize: "1rem",
    transition: "0.3s",
      border: "none",
     boxShadow:
      "0 12px 30px rgba(141,221,199,0.35)",

    background:
      "linear-gradient(135deg,#8dddc7,#9fd6ff)",
    color: "white",
    cursor: "pointer",
  },

};


