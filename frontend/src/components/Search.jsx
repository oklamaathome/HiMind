import React, { useState } from "react";
import tests from "../tests/data/tests";
import { useNavigate } from "react-router-dom";

const Search = () => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  // 🔍 FILTER TESTS
  const filteredTests = tests.filter((test) =>
    test.title.toLowerCase().includes(query.toLowerCase())
  );

  // 🚨 EMPTY SEARCH HANDLING
  const handleSearch = (e) => {
    setQuery(e.target.value);
  };

  return (
    <div style={styles.container}>

      {/* 🌿 HERO */}
      <div style={styles.hero}>
        <h1>Find Mental Health Tests 🌿</h1>
        <p>Search anxiety, depression, ADHD, burnout & more</p>

        {/* 🔍 SEARCH BAR */}
        <input
          type="text"
          placeholder="Search tests..."
          value={query}
          onChange={handleSearch}
          style={styles.searchBar}
        />
      </div>

      {/* ⚠️ EMPTY STATE */}
      {query && filteredTests.length === 0 && (
        <p style={{ textAlign: "center", marginTop: "20px" }}>
          No tests found 😔
        </p>
      )}

      {/* 🧠 TEST CARDS */}
      <div style={styles.grid}>
        {filteredTests.map((test) => (
          <div key={test.id} style={styles.card}>

            <h2>{test.title}</h2>
            <p>{test.description}</p>

            <p style={{ fontSize: "12px", color: "#777" }}>
              {test.questions.length} questions
            </p>

            <button
              style={styles.button}
              onClick={() => navigate(`/test/${test.id}`)}
            >
              Take Test 🧠
            </button>

          </div>
        ))}
      </div>

    </div>
  );
};

export default Search;

/* 🎨 STYLES */
const styles = {
  container: {
    padding: "40px",
    fontFamily: "Poppins, sans-serif",
    background: "#fffdf6",
    minHeight: "100vh",
  },

  hero: {
    textAlign: "center",
    marginBottom: "40px",
  },

  searchBar: {
    width: "60%",
    padding: "12px",
    borderRadius: "30px",
    border: "1px solid #ddd",
    marginTop: "20px",
    outline: "none",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
  },

  card: {
    background: "white",
    padding: "20px",
    borderRadius: "20px",
    boxShadow: "0 5px 15px rgba(0,0,0,0.05)",
  },

  button: {
    marginTop: "10px",
    padding: "10px",
    border: "none",
    borderRadius: "20px",
    background: "#4CAF90",
    color: "white",
    cursor: "pointer",
  },
};