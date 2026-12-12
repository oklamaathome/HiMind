import React, {
  useState,
  useMemo,
  useRef,
  useEffect,
} from "react";

import { useNavigate } from "react-router-dom";

import searchData from "../data/searchData";

const SmartSearch = () => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const navigate = useNavigate();
  const wrapperRef = useRef(null);

  /* 🔍 FILTER RESULTS */
  const results = useMemo(() => {
    if (!query.trim()) return [];

    return searchData.filter((item) =>
      item.title
        .toLowerCase()
        .includes(query.toLowerCase())
    );
  }, [query]);

  /* ❌ CLOSE DROPDOWN OUTSIDE CLICK */
  useEffect(() => {
    const close = (e) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("click", close);

    return () =>
      document.removeEventListener(
        "click",
        close
      );
  }, []);

  /* 🚀 NAVIGATE */
  const handleNavigate = (path) => {
    navigate(path);

    setOpen(false);
    setQuery("");
  };

  return (
    <div
      style={styles.wrapper}
      ref={wrapperRef}
    >
      {/* SEARCH BAR */}
      <div style={styles.searchBox}>
        <input
          type="text"
          placeholder="Search tests..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          style={styles.input}
        />

        <button style={styles.button}>
          🔍
        </button>
      </div>

      {/* RESULTS */}
      {open && query && (
        <div style={styles.dropdown}>
          {results.length > 0 ? (
            results.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                style={styles.item}
                onClick={() =>
                  handleNavigate(item.path)
                }
              >
                <div style={styles.topRow}>
                  <span style={styles.title}>
                    {item.title}
                  </span>

                  <span style={styles.type}>
                    {item.type}
                  </span>
                </div>

                <p style={styles.desc}>
                  {item.description}
                </p>
              </div>
            ))
          ) : (
            <div style={styles.noResults}>
              No results found 🌿
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SmartSearch;

/* 🎨 STYLES */

const styles = {
  wrapper: {
    position: "relative",
    width: "340px",
  },

  searchBox: {
    display: "flex",
    alignItems: "center",
    background: "white",
    borderRadius: "40px",
    padding: "6px",
    boxShadow:
      "0 5px 18px rgba(0,0,0,0.08)",
  },

  input: {
    flex: 1,
    border: "none",
    outline: "none",
    padding: "10px 14px",
    borderRadius: "40px",
    fontSize: "14px",
    background: "transparent",
  },

  button: {
    width: "38px",
    height: "38px",
    borderRadius: "50%",
    border: "none",
    background:
      "linear-gradient(135deg,#8fd3c1,#a6d7ff)",
    color: "white",
    cursor: "pointer",
    fontSize: "15px",
  },

  dropdown: {
    position: "absolute",
    top: "60px",
    width: "100%",
    background: "white",
    borderRadius: "20px",
    overflow: "hidden",
    boxShadow:
      "0 10px 30px rgba(0,0,0,0.12)",
    zIndex: 999,
    maxHeight: "400px",
    overflowY: "auto",
  },

  item: {
    padding: "14px",
    cursor: "pointer",
    borderBottom: "1px solid #f3f3f3",
    transition: "0.2s",
  },

  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontWeight: "600",
    color: "#2e3a3f",
  },

  type: {
    fontSize: "11px",
    padding: "4px 8px",
    borderRadius: "20px",
    background: "#eefbf3",
    color: "#4CAF90",
  },

  desc: {
    fontSize: "12px",
    color: "#777",
    marginTop: "6px",
  },

  noResults: {
    padding: "18px",
    textAlign: "center",
    color: "#888",
  },
};