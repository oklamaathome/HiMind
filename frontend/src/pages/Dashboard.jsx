
/* =========================
   IMPORTS
========================= */

import { useLocation } from "react-router-dom";
import React, {
  useEffect,
  useState,
  useContext,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  AuthContext,
} from "../context/AuthContext";

import MoodJournal
from "../components/MoodJournal";

import CalmingSounds
from "../components/CalmingSounds";

/* =========================
   EXERCISES
========================= */

const exercises = [
  {
    title: "Breathing Reset",
    emoji: "🌿",
    type: "breathing",
    duration: "2 min",

    image:
      "https://cdn-icons-png.flaticon.com/512/4140/4140047.png",

    text:
      "Slow breathing exercise to calm stress and anxiety.",

    steps: [
      "Inhale slowly",
      "Hold your breath",
      "Exhale gently",
      "Repeat calmly",
    ],
  },

  {
    title: "Mindful Walking",
    emoji: "🚶",
    type: "walking",
    duration: "5 min",

    image:
      "https://cdn-icons-png.flaticon.com/512/3063/3063822.png",

    text:
      "Gentle walking meditation for mental clarity.",

    steps: [
      "Walk slowly",
      "Focus on your steps",
      "Relax shoulders",
      "Breathe naturally",
    ],
  },

  {
    title: "Grounding Exercise",
    emoji: "🧠",
    type: "grounding",
    duration: "3 min",

    image:
      "https://cdn-icons-png.flaticon.com/512/3209/3209265.png",

    text:
      "Reconnect with the present moment gently.",

    steps: [
      "Notice 5 things you see",
      "Notice 4 things you feel",
      "Notice 3 sounds",
      "Take deep breaths",
    ],
  },

  {
    title: "Sleep Relaxation",
    emoji: "🌙",
    type: "sleep",
    duration: "4 min",

    image:
      "https://cdn-icons-png.flaticon.com/512/4140/4140048.png",

    text:
      "Relax your thoughts before sleep.",

    steps: [
      "Close your eyes",
      "Relax muscles",
      "Visualize peaceful scenery",
      "Breathe slowly",
    ],
  },
];

const quotes = [
  "Healing takes time 🌿",
  "Your feelings deserve kindness 💛",
  "Small progress still matters ✨",
  "Rest is productive too 🌙",
];

/* =========================
   COMPONENT
========================= */

const Dashboard = () => {

  const navigate =
    useNavigate();

  const {
    user,
    isLoggedIn,
    updateUser,
  } = useContext(AuthContext);

  useEffect(() => {

    if (
      !isLoggedIn ||
      !user
    ) {

      navigate("/auth");

    }

  }, [
    isLoggedIn,
    user,
    navigate,
  ]);

  /* STATES */

  const [results,
    setResults] =
    useState([]);

  const [consultations,
    setConsultations] =
    useState([]);

  const [sessions,
    setSessions] =
    useState([]);

  const [username,
    setUsername] =
    useState(
      user?.name ||
      "Mindful Soul"
    );

  const [about,
    setAbout] =
    useState(
      localStorage.getItem(
        "about"
      ) ||
      "Healing slowly, growing daily ✨"
    );

  const [editing,
    setEditing] =
    useState(false);

  const [quoteIndex,
    setQuoteIndex] =
    useState(0);

  const [noteError,
    setNoteError] =
    useState("");

  /* JOURNAL */

  const [notes,
    setNotes] =
    useState(
      JSON.parse(
        localStorage.getItem(
          "mindNotes"
        )
      ) || []
    );

  const [noteTitle,
    setNoteTitle] =
    useState("");

  const [noteText,
    setNoteText] =
    useState("");

  /* LOAD DATA */

  useEffect(() => {

    const storedResults =
      JSON.parse(
        localStorage.getItem(
          "testResults"
        )
      ) || [];

    const storedConsultations =
      JSON.parse(
        localStorage.getItem(
          "consultations"
        )
      ) || [];

    const storedSessions =
      JSON.parse(
        localStorage.getItem(
          "sessions"
        )
      ) || [];

    setResults(storedResults);

    setConsultations(
      storedConsultations
    );

    setSessions(
      Array.isArray(
        storedSessions
      )
        ? storedSessions
        : storedSessions
        ? [storedSessions]
        : []
    );

  }, []);

  /* QUOTES */

  useEffect(() => {

    const interval =
      setInterval(() => {

        setQuoteIndex(
          (prev) =>
            (prev + 1) %
            quotes.length
        );

      }, 4000);

    return () =>
      clearInterval(interval);

  }, []);

  /* =========================
   ACTIVE EXERCISE
========================= */

const [activeExercise, setActiveExercise] =
  useState(null);

const [breathPhase, setBreathPhase] =
  useState("Inhale");

const [stepIndex, setStepIndex] =
  useState(0);

/* Deep link from the Mindi chatbot: /dashboard?activity=breathing opens that activity. */
const location = useLocation();

useEffect(() => {
  const type = new URLSearchParams(location.search).get("activity");
  if (!type) return;
  const ex = exercises.find((e) => e.type === type);
  if (!ex) return;
  setActiveExercise(ex);
  setStepIndex(0);
  setTimeout(() => {
    document.getElementById("himind-activities")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 150);
}, [location.search]);


  /* =========================
   BREATHING ANIMATION
========================= */

useEffect(() => {

  if (
    !activeExercise ||
    activeExercise.type !== "breathing"
  )
    return;

  const phases = [
    "Inhale",
    "Hold",
    "Exhale",
  ];

  let current = 0;

  const interval =
    setInterval(() => {

      current =
        (current + 1) %
        phases.length;

      setBreathPhase(
        phases[current]
      );

    }, 4000);

  return () =>
    clearInterval(interval);

}, [activeExercise]);

/* =========================
   STEP ROTATION
========================= */

useEffect(() => {

  if (!activeExercise) return;

  const interval =
    setInterval(() => {

      setStepIndex((prev) => {

        if (
          prev ===
          activeExercise.steps.length - 1
        ) {

          return 0;

        }

        return prev + 1;

      });

    }, 3500);

  return () =>
    clearInterval(interval);

}, [activeExercise]);

  /* REVEAL */

  useEffect(() => {

    const reveals =
      document.querySelectorAll(
        ".reveal"
      );

    const observer =
      new IntersectionObserver(
        (entries) => {

          entries.forEach(
            (entry) => {

              if (
                entry.isIntersecting
              ) {

                entry.target.classList.add(
                  "activeReveal"
                );

              }

            }
          );

        },
        {
          threshold: 0.15,
        }
      );

    reveals.forEach(
      (el) =>
        observer.observe(el)
    );

  }, []);

  /* SAVE PROFILE */

  const saveProfile = () => {

    updateUser({
      name: username,
    });

    localStorage.setItem(
      "about",
      about
    );

    setEditing(false);

  };

  /* SAVE NOTE */

  const saveNote = () => {

    if (
      !noteTitle.trim() ||
      !noteText.trim()
    ) {

      setNoteError(
        "Please enter both title and note 🌸"
      );

      return;

    }

    setNoteError("");

    const newNote = {
      id: Date.now(),
      title: noteTitle,
      text: noteText,
      date:
        new Date().toLocaleDateString(),
    };

    const updated = [
      newNote,
      ...notes,
    ];

    setNotes(updated);

    localStorage.setItem(
      "mindNotes",
      JSON.stringify(updated)
    );

    setNoteTitle("");
    setNoteText("");

  };

  /* DELETE NOTE */

  const deleteNote = (id) => {

    const updated =
      notes.filter(
        (note) =>
          note.id !== id
      );

    setNotes(updated);

    localStorage.setItem(
      "mindNotes",
      JSON.stringify(updated)
    );

  };

  /* =========================
   AVATARS
========================= */

const avatars = {
  male:
    "https://cdn-icons-png.flaticon.com/512/6997/6997662.png",

  female:
    "https://cdn-icons-png.flaticon.com/512/4140/4140048.png",
};

const [selectedAvatar, setSelectedAvatar] =
  useState(
    localStorage.getItem("avatar") ||
      avatars.male
  );

  
  return (

    <div style={styles.page}>

      {/* BLOBS */}

      <div style={styles.blob1}></div>
      <div style={styles.blob2}></div>
      <div style={styles.blob3}></div>

      {/* HERO */}

      <div
        style={styles.heroCard}
        className="reveal"
      >

        <div style={styles.glow}></div>

        <div style={styles.heroGraphic1}>
          ✨
        </div>

        <div style={styles.heroGraphic2}>
          🌿
        </div>

        <div style={styles.avatarWrap}>

  <div style={styles.avatarRing}></div>

  <img
    src={selectedAvatar}
    alt=""
    style={styles.avatarImg}
  />

</div>

<div style={styles.avatarButtons}>

  <button
    style={styles.avatarBtn}
    onClick={() => {

      setSelectedAvatar(
        avatars.male
      );

      localStorage.setItem(
        "avatar",
        avatars.male
      );

    }}
  >
    👩 Female 
  </button>

  <button
    style={styles.avatarBtn}
    onClick={() => {

      setSelectedAvatar(
        avatars.female
      );

      localStorage.setItem(
        "avatar",
        avatars.female
      );

    }}
  >
    👨 Male
  </button>

</div>

        {!editing ? (
          <>

            <h1 style={styles.name}>
              Welcome back,
              {" "}
              {username}
            </h1>

            <p style={styles.quote}>
              {
                quotes[
                  quoteIndex
                ]
              }
            </p>

            <p style={styles.about}>
              {about}
            </p>

            <button
              style={styles.editBtn}
              onClick={() =>
                setEditing(true)
              }
            >
              Edit Profile
            </button>

          </>
        ) : (
          <>

            <input
              style={styles.input}
              value={username}
              onChange={(e) =>
                setUsername(
                  e.target.value
                )
              }
            />

            <textarea
              style={styles.textarea}
              value={about}
              onChange={(e) =>
                setAbout(
                  e.target.value
                )
              }
            />

            <button
              style={styles.saveBtn}
              onClick={saveProfile}
            >
              Save Changes 🌸
            </button>

          </>
        )}

      </div>

      {/* STATS */}

      {/* EXERCISES */}

      <section
  id="himind-activities"
  style={styles.exerciseSection}
  className="reveal"
>

  <div style={styles.sectionHeader}>

    <div>

      <h2 style={styles.sectionTitle}>
        🌿 Relaxing Exercises
      </h2>

      <p style={styles.sectionText}>
        Guided wellness activities
        designed to reduce stress,
        anxiety and overthinking.
      </p>

    </div>

  </div>

  <div style={styles.exerciseGrid}>

    {exercises.map((item, i) => (

      <div
        key={i}
        style={styles.exerciseCard}
      >

        <div style={styles.exerciseTop}>

          <img
            src={item.image}
            alt=""
            style={styles.exerciseImg}
          />

          <div
            style={styles.exerciseDuration}
          >
            ⏳ {item.duration}
          </div>

        </div>

        <h3 style={styles.exerciseTitle}>
          {item.emoji} {item.title}
        </h3>

        <p style={styles.exerciseText}>
          {item.text}
        </p>

        <button
          style={styles.exerciseBtn}
          onClick={() => {

            setActiveExercise(item);

            setStepIndex(0);

          }}
        >
          Start Exercise
        </button>

      </div>

    ))}

  </div>

  {activeExercise && (

    <div style={styles.activeExerciseBox}>

      <div style={styles.activeExerciseLeft}>

        <img
          src={activeExercise.image}
          alt=""
          style={styles.activeExerciseImg}
        />

      </div>

      <div>

        <h2 style={styles.activeTitle}>
          {activeExercise.emoji}
          {" "}
          {activeExercise.title}
        </h2>

        <p style={styles.activeDesc}>
          Relax slowly and follow
          the guided steps below.
        </p>

        {/* BREATHING */}

        {activeExercise.type ===
          "breathing" && (

          <div
            style={{
              ...styles.breathCircle,

              transform:
                breathPhase ===
                "Inhale"
                  ? "scale(1.2)"
                  : breathPhase ===
                    "Hold"
                  ? "scale(1.1)"
                  : "scale(0.9)",
            }}
          >

            <span
              style={styles.breathText}
            >
              {breathPhase}
            </span>

          </div>

        )}

        {/* WALKING */}

        {activeExercise.type ===
          "walking" && (

          <div style={styles.walkingWrap}>

            <div
              style={styles.walkingRoad}
            ></div>

            <div
              style={styles.walkingEmoji}
            >
              🚶
            </div>

          </div>

        )}

        {/* SLEEP */}

        {activeExercise.type ===
          "sleep" && (

          <div style={styles.sleepAnimation}>
            🌙 ✨ 😴
          </div>

        )}

        {/* GROUNDING */}

        {activeExercise.type ===
          "grounding" && (

          <div
            style={styles.groundingBox}
          >
            🧠 Stay Present
          </div>

        )}

        <div style={styles.stepCard}>

          <h4 style={styles.stepTitle}>
            Current Step
          </h4>

          <p style={styles.stepText}>
            {
              activeExercise.steps[
                stepIndex
              ]
            }
          </p>

        </div>

        <button
          style={styles.closeExerciseBtn}
          onClick={() =>
            setActiveExercise(null)
          }
        >
          Close Exercise
        </button>

      </div>

    </div>

  )}

</section>

      {/* RESULTS */}

      <div
        style={styles.section}
        className="reveal"
      >

        <h2 style={styles.sectionTitle}>
          📊 Mental Health Results
        </h2>

        {results.length === 0 ? (

          <div style={styles.emptyCard}>
            No test results yet 🌸
          </div>

        ) : (

          results.map(
            (r, index) => (

              <div
                key={index}
                style={styles.resultCard}
              >

                <div>

                  <h3>
                    {
                      r.testTitle
                    }
                  </h3>

                  <p>
                    {
                      r.createdAt
                        ? new Date(
                            r.createdAt
                          ).toLocaleDateString()
                        : "Recently"
                    }
                  </p>

                </div>

                <div
                  style={
                    styles.scoreCircle
                  }
                >
                  {r.score}
                </div>

              </div>

            )
          )

        )}

      </div>

      {/* SESSIONS */}

     

      {/* JOURNAL */}

      <section
        style={styles.journalSection}
        className="reveal"
      >

        <div style={styles.diaryGraphicWrap}>

          <img
            src="https://cdn-icons-png.flaticon.com/512/3659/3659898.png"
            alt=""
            style={styles.diaryGraphic}
          />

        </div>

        <div style={styles.journalCard}>

          <h2 style={styles.sectionTitle}>
            🌸 Personal Journal
          </h2>

          <input
            placeholder="Diary title..."
            style={styles.input}
            value={noteTitle}
            onChange={(e) =>
              setNoteTitle(
                e.target.value
              )
            }
          />

          <textarea
            placeholder="Write your feelings..."
            style={styles.textarea}
            value={noteText}
            onChange={(e) =>
              setNoteText(
                e.target.value
              )
            }
          />

          {noteError && (
            <p style={styles.errorText}>
              {noteError}
            </p>
          )}

          <button
            style={styles.saveBtn}
            onClick={saveNote}
          >
            Save Note ✨
          </button>

        </div>

      </section>

      {/* NOTES */}

      <div
        style={styles.notesGrid}
        className="reveal"
      >

        {notes.map((note) => (

          <div
            key={note.id}
            style={styles.noteCard}
          >

            <div style={styles.noteTop}>
              📖
            </div>

            <h3>
              {note.title}
            </h3>

            <p>
              {note.text}
            </p>

            <p>
            <span>
              {note.date}   
            </span>
        
            </p>

            <button
              style={styles.deleteBtn}
              onClick={() =>
                deleteNote(note.id)
              }
            >
                 Delete
            </button>

          </div>

        ))}

      </div>

      {/* SOUNDS */}

      <div className="reveal">
        <CalmingSounds />
      </div>

    </div>

  );

};

export default Dashboard;

/* =========================
   STYLES
========================= */

const styles = {

  page: {
    minHeight: "100vh",
    padding: "40px 20px",
    background:
      "linear-gradient(180deg,#f8fffb,#eef7ff,#fffdf9)",
    fontFamily:
      "Poppins, sans-serif",
    overflow: "hidden",
    position: "relative",
  },

  blob1: {
    position: "fixed",
    width: "320px",
    height: "320px",
    borderRadius: "50%",
    background: "#dffff3",
    top: "-100px",
    left: "-100px",
    filter: "blur(110px)",
    animation:
      "float1 10s ease infinite",
  },

  blob2: {
    position: "fixed",
    width: "280px",
    height: "280px",
    borderRadius: "50%",
    background: "#dff2ff",
    bottom: "-100px",
    right: "-100px",
    filter: "blur(110px)",
    animation:
      "float2 12s ease infinite",
  },

  blob3: {
    position: "fixed",
    width: "220px",
    height: "220px",
    borderRadius: "50%",
    background: "#fff2dc",
    top: "50%",
    left: "50%",
    filter: "blur(90px)",
  },

  heroCard: {
    maxWidth: "1100px",
    margin: "0 auto 40px",
    padding: "55px",
    borderRadius: "40px",
    textAlign: "center",
    background:
      "rgba(255,255,255,0.2)",
    backdropFilter:
      "blur(24px)",
    border:
      "1px solid rgba(255,255,255,0.25)",
    boxShadow:
      "0 20px 60px rgba(0,0,0,0.08)",
    position: "relative",
    overflow: "hidden",
    zIndex: 2,
  },

  glow: {
    position: "absolute",
    width: "320px",
    height: "320px",
    borderRadius: "50%",
    background: "#e6fff4",
    top: "-120px",
    right: "-120px",
    filter: "blur(110px)",
  },

  heroGraphic1: {
    position: "absolute",
    top: "40px",
    left: "50px",
    fontSize: "34px",
    animation:
      "floatY 5s ease infinite",
  },

  heroGraphic2: {
    position: "absolute",
    right: "70px",
    bottom: "40px",
    fontSize: "40px",
    animation:
      "floatY 7s ease infinite",
  },

  avatarWrap: {
    width: "150px",
    height: "150px",
    margin: "0 auto 25px",
    borderRadius: "50%",
    overflow: "hidden",
    position: "relative",
    background:
      "linear-gradient(135deg,#8fd3c1,#a6d7ff)",
    animation:
      "floatY 5s ease infinite",
  },

  avatarRing: {
    position: "absolute",
    inset: "-8px",
    borderRadius: "50%",
    border:
      "2px dashed rgba(255,255,255,0.6)",
    animation:
      "spin 18s linear infinite",
  },

  avatarImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },

  name: {
    fontSize: "44px",
    color: "#20353a",
  },

  quote: {
    color: "#6c7b80",
    marginTop: "10px",
    fontSize: "18px",
  },

  about: {
    maxWidth: "700px",
    margin: "20px auto",
    lineHeight: 1.9,
    color: "#607176",
  },

  editBtn: {
    marginTop: "25px",
    padding: "15px 28px",
    borderRadius: "18px",
    border: "none",
    background:
      "linear-gradient(135deg,#8fd3c1,#a6d7ff)",
    color: "white",
    cursor: "pointer",
    fontWeight: "600",
  },

  saveBtn: {
    marginTop: "18px",
    padding: "15px 28px",
    borderRadius: "18px",
    border: "none",
    background:
      "linear-gradient(135deg,#ffd89b,#a8edea)",
    cursor: "pointer",
    fontWeight: "600",
  },

 deleteBtn: {
    padding: "11px 22px",
    borderRadius: "14px",
    border: "none",
    background: "linear-gradient(135deg,#ff9a9e,#fecfef)",
    color: "#24343a",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
    transition: "opacity 0.2s",
  },

  input: {
    width: "100%",
    padding: "16px",
    borderRadius: "18px",
    border: "1px solid #e4ece8",
    marginBottom: "15px",
    outline: "none",
    background:
      "rgba(255,255,255,0.75)",
  },

  textarea: {
    width: "100%",
    height: "140px",
    borderRadius: "18px",
    border: "1px solid #e4ece8",
    padding: "16px",
    resize: "none",
    outline: "none",
    background:
      "rgba(255,255,255,0.75)",
  },

  errorText: {
    color: "#d84a4a",
    marginTop: "10px",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(250px,1fr))",
    gap: "25px",
    marginBottom: "40px",
    zIndex: 2,
    position: "relative",
  },

  statCard: {
    padding: "35px",
    borderRadius: "30px",
    textAlign: "center",
    background:
      "rgba(255,255,255,0.2)",
    backdropFilter:
      "blur(20px)",
    border:
      "1px solid rgba(255,255,255,0.25)",
    boxShadow:
      "0 15px 40px rgba(0,0,0,0.05)",
    transition: "0.4s",
  },

  statEmoji: {
    fontSize: "42px",
    marginBottom: "10px",
  },

  section: {
    marginBottom: "40px",
    position: "relative",
    zIndex: 2,
  },

  sectionTitle: {
    fontSize: "34px",
    color: "#20353a",
    marginBottom: "25px",
  },

  resultCard: {
    background:
      "rgba(255,255,255,0.2)",
    backdropFilter:
      "blur(18px)",
    padding: "24px",
    borderRadius: "26px",
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
    marginBottom: "18px",
    border:
      "1px solid rgba(255,255,255,0.25)",
  },

  scoreCircle: {
    width: "72px",
    height: "72px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background:
      "linear-gradient(135deg,#8fd3c1,#a6d7ff)",
    color: "white",
    fontWeight: "700",
  },

  daysBadge: {
    padding: "12px 18px",
    borderRadius: "999px",
    background:
      "linear-gradient(135deg,#fff0d8,#eefbff)",
  },

  emptyCard: {
    padding: "30px",
    borderRadius: "24px",
    textAlign: "center",
    background:
      "rgba(255,255,255,0.25)",
    backdropFilter:
      "blur(18px)",
  },

  exerciseSection: {
    marginBottom: "50px",
    zIndex: 2,
    position: "relative",
  },

  exerciseGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(250px,1fr))",
    gap: "25px",
  },

  exerciseCard: {
    padding: "30px",
    borderRadius: "30px",
    background:
      "rgba(255,255,255,0.22)",
    textAlign: "center",
    backdropFilter:
      "blur(18px)",
    border:
      "1px solid rgba(255,255,255,0.25)",
    transition: "0.4s",
  },

  exerciseImg: {
    width: "110px",
    marginBottom: "20px",
    animation:
      "floatY 5s ease infinite",
  },

  exerciseBtn: {
    marginTop: "18px",
    padding: "14px 24px",
    borderRadius: "16px",
    border: "none",
    background:
      "linear-gradient(135deg,#8fd3c1,#a6d7ff)",
    color: "white",
    cursor: "pointer",
  },

  journalSection: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(320px,1fr))",
    gap: "30px",
    alignItems: "center",
    marginBottom: "40px",
  },

  diaryGraphicWrap: {
    textAlign: "center",
  },

  diaryGraphic: {
    width: "280px",
    animation:
      "floatY 6s ease infinite",
  },

  journalCard: {
    background:
      "rgba(255,255,255,0.22)",
    padding: "35px",
    borderRadius: "35px",
    backdropFilter:
      "blur(18px)",
    border:
      "1px solid rgba(255,255,255,0.25)",
  },

  notesGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(280px,1fr))",
    gap: "22px",
    marginBottom: "50px",
  },

  noteCard: {
    padding: "25px",
    borderRadius: "28px",
    background:
      "rgba(210, 253, 201, 0.22)",
    backdropFilter:
      "blur(18px)",
    border:
      "1px solid rgba(255,255,255,0.25)",
  },

  noteTop: {
    fontSize: "38px",
    marginBottom: "12px",
  },

  avatarButtons: {
  display: "flex",
  justifyContent: "center",
  gap: "12px",
  marginTop: "20px",
},

avatarBtn: {
  padding: "10px 18px",
  border: "none",
  borderRadius: "14px",
  cursor: "pointer",
  background:
    "rgba(255,255,255,0.7)",
  backdropFilter: "blur(10px)",
},

sectionHeader: {
  marginBottom: "30px",
},

sectionText: {
  color: "#607176",
  lineHeight: "1.8",
},

exerciseTop: {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
},

exerciseDuration: {
  background:
    "linear-gradient(135deg,#eefbff,#f8fffb)",
  padding: "8px 14px",
  borderRadius: "999px",
  fontSize: "13px",
},

exerciseTitle: {
  marginTop: "16px",
},

exerciseText: {
  color: "#607176",
  lineHeight: "1.7",
  marginTop: "10px",
},

activeExerciseBox: {
  marginTop: "40px",
  background:
    "rgba(255,255,255,0.72)",
  backdropFilter: "blur(18px)",
  borderRadius: "35px",
  padding: "35px",
  display: "grid",
  gridTemplateColumns:
    "repeat(auto-fit,minmax(320px,1fr))",
  gap: "30px",
},

activeExerciseLeft: {
  textAlign: "center",
},

activeExerciseImg: {
  width: "240px",
},

activeTitle: {
  fontSize: "32px",
},

activeDesc: {
  color: "#607176",
  lineHeight: "1.8",
},

breathCircle: {
  width: "180px",
  height: "180px",
  borderRadius: "50%",
  margin: "35px auto",
  background:
    "linear-gradient(135deg,#8fd3c1,#a6d7ff)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "4s ease",
},

breathText: {
  color: "white",
  fontSize: "28px",
  fontWeight: "700",
},

walkingWrap: {
  marginTop: "30px",
  position: "relative",
  height: "100px",
},

walkingRoad: {
  position: "absolute",
  width: "100%",
  height: "4px",
  background: "#cfdde4",
  top: "65px",
},

walkingEmoji: {
  position: "absolute",
  fontSize: "60px",
  animation:
    "walkMove 6s linear infinite",
},

sleepAnimation: {
  marginTop: "30px",
  fontSize: "60px",
  textAlign: "center",
  animation:
    "pulseGlow 3s ease infinite",
},

groundingBox: {
  marginTop: "30px",
  padding: "30px",
  borderRadius: "24px",
  background:
    "linear-gradient(135deg,#eefbff,#f8fffb)",
  textAlign: "center",
  fontSize: "28px",
  fontWeight: "600",
},

stepCard: {
  marginTop: "30px",
  background:
    "rgba(255,255,255,0.8)",
  padding: "24px",
  borderRadius: "22px",
},

stepTitle: {
  marginBottom: "10px",
},

stepText: {
  lineHeight: "1.8",
},

closeExerciseBtn: {
  marginTop: "25px",
  padding: "14px 24px",
  borderRadius: "16px",
  border: "none",
  background:
    "linear-gradient(135deg,#ffd89b,#a8edea)",
  cursor: "pointer",
},

};

/* =========================
   GLOBAL ANIMATIONS
========================= */

const style =
  document.createElement(
    "style"
  );

style.innerHTML = `

*{
  box-sizing:border-box;
  scroll-behavior:smooth;
}

button{
  transition:0.35s;
}

button:hover{
  transform:
    translateY(-5px)
    scale(1.03);
}

.statCard:hover,
.exerciseCard:hover,
.noteCard:hover,
.resultCard:hover{
  transform:
    translateY(-6px);
}

.reveal{
  opacity:0;
  transform:translateY(80px);
  transition:1s ease;
}

.activeReveal{
  opacity:1;
  transform:translateY(0);
}

@keyframes floatY{

  0%{
    transform:translateY(0px);
  }

  50%{
    transform:translateY(-18px);
  }

  100%{
    transform:translateY(0px);
  }

}

@keyframes spin{

  from{
    transform:rotate(0deg);
  }

  to{
    transform:rotate(360deg);
  }

}

@keyframes float1{

  0%{
    transform:translateY(0);
  }

  50%{
    transform:translateY(-30px);
  }

  100%{
    transform:translateY(0);
  }

}

@keyframes float2{

  0%{
    transform:translateY(0);
  }

  50%{
    transform:translateY(30px);
  }

  100%{
    transform:translateY(0);
  }

}

@keyframes walkMove {

  0%{
    left:-10%;
  }

  100%{
    left:100%;
  }

}

@keyframes pulseGlow {

  0%{
    transform:scale(1);
    opacity:0.8;
  }

  50%{
    transform:scale(1.08);
    opacity:1;
  }

  100%{
    transform:scale(1);
    opacity:0.8;
  }

}

`;

document.head.appendChild(
  style
);

