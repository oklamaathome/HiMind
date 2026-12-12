import React, {
  useEffect,
  useState,
} from "react";

const MoodJournal = () => {

  const [text, setText] =
    useState("");

  const [saved, setSaved] =
    useState(false);

  /* LOAD SAVED JOURNAL */
  useEffect(() => {

    const savedJournal =
      localStorage.getItem(
        "moodJournal"
      );

    if (savedJournal) {
      setText(savedJournal);
    }

  }, []);

  /* AUTO SAVE */
  useEffect(() => {

    const timer = setTimeout(() => {

      localStorage.setItem(
        "moodJournal",
        text
      );

      if (text.trim()) {

        setSaved(true);

        setTimeout(() => {
          setSaved(false);
        }, 2000);

      }

    }, 1000);

    return () =>
      clearTimeout(timer);

  }, [text]);

  return (

    <div style={styles.card}>

      <h2 style={styles.title}>
        📔 Mood Journal
      </h2>

      <p style={styles.subtitle}>
        Write your feelings safely 🌸
      </p>

      <textarea
        value={text}
        onChange={(e) =>
          setText(e.target.value)
        }
        placeholder="Today I feel..."
        style={styles.textarea}
      />

      {saved && (
        <p style={styles.saved}>
          Auto-saved ✨
        </p>
      )}

    </div>
  );
};

export default MoodJournal;

const styles = {

  card: {
    background:
      "rgba(255,255,255,0.7)",
    backdropFilter: "blur(12px)",
    borderRadius: "25px",
    padding: "30px",
    marginTop: "30px",
    boxShadow:
      "0 8px 25px rgba(0,0,0,0.05)",
  },

  title: {
    color: "#2e3a3f",
  },

  subtitle: {
    color: "#666",
    marginBottom: "15px",
  },

  textarea: {
    width: "100%",
    height: "180px",
    border: "none",
    borderRadius: "20px",
    padding: "20px",
    resize: "none",
    outline: "none",
    background: "#fffdf8",
    fontSize: "15px",
  },

  saved: {
    marginTop: "10px",
    color: "#4CAF90",
    fontWeight: "500",
  },
};