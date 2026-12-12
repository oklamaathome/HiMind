import React, { useContext } from "react";
import { SoundContext, globalSounds } from "../context/SoundContext";

const CalmingSounds = () => {
  const {
    active,
    playing,
    progress,
    currentTrack,
    togglePlay,
    changeTrack,
  } = useContext(SoundContext);

  return (
    <div style={styles.wrapper}>
      {/* FLOATING GRAPHICS */}
      <div style={styles.blob1}></div>
      <div style={styles.blob2}></div>

      {/* MAIN PLAYER */}
      <div style={styles.playerCard} className="responsive-player-card">
        
        {/* LEFT IMAGE */}
        <div style={styles.left}>
          <div style={styles.imageWrap} className="responsive-image-wrap">
            <img
              src={currentTrack?.image}
              alt=""
              style={styles.image}
            />

            {/* Animated Pulsing Background Rings */}
            {playing && (
              <>
                <div style={styles.ring1} className="responsive-ring-1"></div>
                <div style={styles.ring2} className="responsive-ring-2"></div>
                <div style={styles.ring3} className="responsive-ring-3"></div>
              </>
            )}
          </div>
        </div>

        {/* RIGHT DETAILS PANEL */}
        <div style={styles.right}>
          <div style={styles.topBadge}>
            🎵 Relaxing Sounds
          </div>

          <h2 style={styles.title}>
            {currentTrack?.emoji} {currentTrack?.title}
          </h2>

          <p style={styles.subtitle}>
            Calm your mind, reduce anxiety, and relax your thoughts with peaceful ambient sounds.
          </p>

          {/* EQUALIZER WAVE BARS */}
          <div style={styles.waveRow}>
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                style={{
                  ...styles.wave,
                  animationDelay: `${i * 0.08}s`,
                  height: playing ? `${20 + Math.random() * 40}px` : "12px",
                  background: currentTrack?.color,
                }}
              ></div>
            ))}
          </div>

          {/* TIMELINE PROGRESS */}
          <div style={styles.progressWrap}>
            <div
              style={{
                ...styles.progress,
                width: `${progress}%`,
                background: currentTrack?.color,
              }}
            ></div>
          </div>

          {/* ACTION BUTTON CONTROLS */}
          <div style={styles.controls} className="responsive-controls">
            <button
              style={{
                ...styles.playBtn,
                background: currentTrack?.color,
              }}
              onClick={togglePlay}
            >
              {playing ? "⏸ Pause" : "▶ Play"}
            </button>
          </div>

          {/* SELECTION TRACK LIST */}
          <div style={styles.trackGrid} className="responsive-track-grid">
            {globalSounds.map((item, index) => (
              <div
                key={index}
                className="trackCard"
                style={{
                  ...styles.trackCard,
                  border:
                    active === index
                      ? `2px solid ${item.color}`
                      : "2px solid transparent",
                }}
                onClick={() => changeTrack(index)}
              >
                <div style={styles.trackEmoji}>
                  {item.emoji}
                </div>

                <div>
                  <h4 style={styles.trackTitle}>
                    {item.title}
                  </h4>
                  <p style={styles.trackText}>
                    Relax & Heal
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
};

export default CalmingSounds;

/* =========================
    STYLES & INJECTED STYLESHEET
========================= */

const styles = {
  wrapper: {
    position: "relative",
    padding: "60px 20px",
    overflowX: "hidden", // Prevents side-scrolling layout breakages on small screens
    minHeight: "100vh",
  },
  blob1: {
    position: "absolute",
    width: "280px",
    height: "280px",
    borderRadius: "50%",
    background: "#dff8ff",
    filter: "blur(100px)",
    top: "-100px",
    left: "-100px",
    zIndex: 1,
  },
  blob2: {
    position: "absolute",
    width: "320px",
    height: "320px",
    borderRadius: "50%",
    background: "#e4fff0",
    filter: "blur(100px)",
    bottom: "-120px",
    right: "-100px",
    zIndex: 1,
  },
  playerCard: {
    position: "relative",
    zIndex: 2,
    maxWidth: "1200px",
    margin: "0 auto",
    alignItems: "center",
    borderRadius: "40px",
    background: "rgba(255,255,255,0.7)",
    backdropFilter: "blur(18px)",
    WebkitBackdropFilter: "blur(18px)",
    boxShadow: "0 20px 60px rgba(0,0,0,0.06)",
  },
  left: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  imageWrap: {
    position: "relative",
    width: "100%",
    maxWidth: "330px",
    aspectRatio: "1/1",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: "50%",
    border: "10px solid rgba(255,255,255,0.8)",
    position: "relative",
    zIndex: 5,
    animation: "floatMusic 5s ease-in-out infinite",
  },
  ring1: {
    position: "absolute",
    width: "106%",
    height: "106%",
    borderRadius: "50%",
    border: "2px solid rgba(255,255,255,0.5)",
    animation: "pulseRing 2s linear infinite",
  },
  ring2: {
    position: "absolute",
    width: "118%",
    height: "118%",
    borderRadius: "50%",
    border: "2px solid rgba(255,255,255,0.3)",
    animation: "pulseRing 3s linear infinite",
  },
  ring3: {
    position: "absolute",
    width: "130%",
    height: "130%",
    borderRadius: "50%",
    border: "2px solid rgba(255,255,255,0.2)",
    animation: "pulseRing 4s linear infinite",
  },
  right: {
    position: "relative",
    zIndex: 2,
    width: "100%",
  },
  topBadge: {
    display: "inline-block",
    padding: "8px 16px",
    borderRadius: "999px",
    background: "#eefcff",
    marginBottom: "16px",
    fontWeight: "600",
    fontSize: "14px",
    color: "#24515a",
  },
  title: {
    fontSize: "clamp(1.8rem, 4vw, 3rem)",
    color: "#20353a",
    margin: "0 0 15px 0",
    fontWeight: "700",
    lineHeight: "1.2",
  },
  subtitle: {
    lineHeight: "1.7",
    color: "#607176",
    marginBottom: "28px",
    fontSize: "16px",
  },
  waveRow: {
    display: "flex",
    alignItems: "flex-end",
    gap: "3px",
    height: "60px",
    marginBottom: "25px",
    overflow: "hidden",
  },
  wave: {
    flex: 1,
    maxWidth: "8px",
    minWidth: "3px",
    borderRadius: "999px",
    animation: "waveDance 1s ease-in-out infinite",
    transition: "height 0.3s ease",
  },
  progressWrap: {
    width: "100%",
    height: "8px",
    borderRadius: "999px",
    background: "rgba(0,0,0,0.06)",
    overflow: "hidden",
    marginBottom: "30px",
  },
  progress: {
    height: "100%",
    borderRadius: "999px",
    transition: "width 0.1s linear",
  },
  controls: {
    marginBottom: "35px",
  },
  playBtn: {
    padding: "16px 40px",
    border: "none",
    borderRadius: "18px",
    color: "white",
    fontWeight: "700",
    fontSize: "16px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
    boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
    width: "auto",
  },
  trackGrid: {
    gap: "14px",
  },
  trackCard: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "14px",
    borderRadius: "20px",
    background: "rgba(255,255,255,0.8)",
    cursor: "pointer",
    transition: "transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s ease",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
  },
  trackEmoji: {
    width: "50px",
    height: "50px",
    borderRadius: "16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg,#f5fffb,#eef8ff)",
    fontSize: "24px",
    flexShrink: 0,
  },
  trackTitle: {
    margin: "0 0 3px 0",
    color: "#20353a",
    fontSize: "16px",
    fontWeight: "600",
  },
  trackText: {
    color: "#708087",
    fontSize: "13px",
    margin: 0,
  },
};

// Injection of responsive adjustments and core keyframe logic
if (typeof document !== "undefined" && !document.getElementById("audio-player-styles")) {
  const style = document.createElement("style");
  style.id = "audio-player-styles";
  style.innerHTML = `
    .responsive-player-card {
      display: grid;
      grid-template-columns: 1fr 1.2fr;
      padding: 50px;
      gap: 50px;
    }
    .responsive-track-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    }

    @keyframes pulseRing {
      0% { transform: scale(0.92); opacity: 0.6; }
      100% { transform: scale(1.08); opacity: 0; }
    }
    @keyframes waveDance {
      0% { transform: scaleY(0.4); }
      50% { transform: scaleY(1.2); }
      100% { transform: scaleY(0.4); }
    }
    @keyframes floatMusic {
      0% { transform: translateY(0px); }
      50% { transform: translateY(-10px); }
      100% { transform: translateY(0px); }
    }

    button:hover {
      transform: translateY(-2px);
    }
    .trackCard:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px rgba(0,0,0,0.06);
    }

    /* Tablet and Small Screen Adaptations */
    @media (max-width: 992px) {
      .responsive-player-card {
        grid-template-columns: 1fr;
        padding: 40px 30px;
        gap: 40px;
      }
      .responsive-image-wrap {
        max-width: 260px;
      }
    }

    /* Mobile Deep Optimization */
    @media (max-width: 576px) {
      .responsive-player-card {
        padding: 24px 20px;
        gap: 32px;
        border-radius: 28px;
      }
      .responsive-image-wrap {
        max-width: 200px;
      }
      /* Scale down custom percentage rings so they don't leak out of parent wrappers */
      .responsive-ring-1 { width: 104%; height: 104%; }
      .responsive-ring-2 { width: 112%; height: 112%; }
      .responsive-ring-3 { width: 120%; height: 120%; }
      
      .responsive-controls button {
        width: 100%;
        text-align: center;
      }
      .responsive-track-grid {
        grid-template-columns: 1fr !important;
      }
    }
  `;
  document.head.appendChild(style);
}