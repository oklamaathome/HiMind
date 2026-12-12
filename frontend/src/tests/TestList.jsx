import React from "react";
import { Link } from "react-router-dom";
import tests from "./data/tests";

const TestList = () => {
  return (
    <div style={styles.page}>

      <div style={styles.hero}>
        <h1>Mental Health Tests</h1>
        <p>
          Take scientifically inspired self-assessments to better
          understand your mental well-being.
        </p>
      </div>

      <div style={styles.grid}>
        {tests.map((test) => (
          <div key={test.id} style={styles.card}>
            <h2>{test.title}</h2>
            <p>{test.description}</p>

            <Link to={`/test/${test.id}`}>
              <button style={styles.button}>
                Take Test
              </button>
            </Link>
          </div>
        ))}
      </div>

    </div>
  );
};

const styles = {
  page: {
    padding: "40px",
    background: "#f4fbf8",
    minHeight: "100vh",
  },

  hero: {
    textAlign: "center",
    marginBottom: "50px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px,1fr))",
    gap: "25px",
  },

  card: {
    background: "white",
    padding: "25px",
    borderRadius: "15px",
    boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
  },

  button: {
    marginTop: "15px",
    padding: "10px 20px",
    border: "none",
    borderRadius: "10px",
    background: "#4CAF90",
    color: "white",
    cursor: "pointer",
  },
};

export default TestList;