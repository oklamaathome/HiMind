/* =========================
   IMPORTS
========================= */
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import BreathingSection from "../components/BreathingSection.jsx";

/* =========================
   HERO IMAGES
========================= */
const heroImages = [
  // Bundled locally (Unsplash licence) so the hero never shows a blank grey box.
  "/hero/hero-1.jpg",
  "/hero/hero-2.jpg",
  "/hero/hero-3.jpg",
];

/* =========================
   REVIEWS
========================= */
const reviews = [
  {
    name: "Zara",
    text: "This platform helped me feel emotionally safe again.",
    image: "https://randomuser.me/api/portraits/women/44.jpg",
  },
  {
    name: "Ali",
    text: "The calming design instantly reduced my stress.",
    image: "https://randomuser.me/api/portraits/men/32.jpg",
  },
  {
    name: "Amana",
    text: "Everything feels supportive and peaceful here.",
    image: "https://randomuser.me/api/portraits/women/65.jpg",
  },
  {
    name: "John",
    text: "Booking therapy sessions became so easy.",
    image: "https://randomuser.me/api/portraits/men/52.jpg",
  },
  {
    name: "Zafar",
    text: "I finally understand my anxiety better.",
    image: "https://randomuser.me/api/portraits/men/41.jpg",
  },
];

/* =========================
   FEATURES
========================= */
const features = [
  {
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200",
    title: "Mental Health Assessments",
    text: "Gentle emotional wellness tests that help you understand yourself better.",
  },
  {
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1200",
    title: "Professional Therapists",
    text: "Connect with compassionate specialists who genuinely care about your wellbeing.",
  },
  {
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=1200",
    title: "Relaxing Experience",
    text: "Every section is designed to reduce stress and create emotional comfort.",
  },
];

const Home = () => {
  const navigate = useNavigate();

  /* =========================
     HERO SLIDER
  ========================= */
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  /* =========================
     RISE ANIMATION
  ========================= */
  useEffect(() => {
    const sections = document.querySelectorAll(".reveal");
    const revealOnScroll = () => {
      sections.forEach((sec) => {
        const top = sec.getBoundingClientRect().top;
        if (top < window.innerHeight - 100) {
          sec.classList.add("activeReveal");
        }
      });
    };

    window.addEventListener("scroll", revealOnScroll);
    revealOnScroll();

    return () => window.removeEventListener("scroll", revealOnScroll);
  }, []);

  /* =========================
     TYPING EFFECT
  ========================= */
  const texts = ["Your Mind Matters", "Healing Starts Here", "You Deserve Peace"];
  const [textIndex, setTextIndex] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [charIndex, setCharIndex] = useState(0);

  useEffect(() => {
    const current = texts[textIndex];
    if (charIndex < current.length) {
      const timeout = setTimeout(() => {
        setDisplayText((prev) => prev + current.charAt(charIndex));
        setCharIndex((prev) => prev + 1);
      }, 70);
      return () => clearTimeout(timeout);
    } else {
      const timeout = setTimeout(() => {
        setDisplayText("");
        setCharIndex(0);
        setTextIndex((prev) => (prev === texts.length - 1 ? 0 : prev + 1));
      }, 2200);
      return () => clearTimeout(timeout);
    }
  }, [charIndex, textIndex]);

  return (
    <div style={styles.page}>
      {/* GRAPHIC BACKGROUNDS */}
      <div style={styles.bgCircle1}></div>
      <div style={styles.bgCircle2}></div>
      <div style={styles.bgCircle3}></div>
      <div style={styles.mesh1}></div>
      <div style={styles.mesh2}></div>

      {/* HERO */}
      <section style={styles.hero}>
        <div
          style={{
            ...styles.heroBg,
            backgroundImage: `url(${heroImages[index]})`,
          }}
        ></div>
        <div style={styles.darkOverlay}></div>

        <div style={styles.heroContent} className="fadeUp">
          <h1 style={styles.heroTitle}>
            {displayText}
            <span style={styles.cursor}>|</span>
          </h1>
          <p style={styles.heroSubtitle}>
            A peaceful platform designed to help you feel calm, emotionally safe, and understood.
          </p>
          <div style={styles.heroButtons}>
            <button style={styles.primaryBtn} onClick={() => navigate("/test")}>
              Start Assessment
            </button>
            <button style={styles.secondaryBtn} onClick={() => navigate("/professionals")}>
              Book Session
            </button>
          </div>
        </div>
      </section>

      {/* SUPPORT */}
      <section style={styles.supportSection} className="reveal responsive-split-section">
        <div style={styles.supportImageWrap}>
          <img
            src="https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=1200"
            alt=""
            style={styles.supportImage}
          />
          <div style={styles.imageGlow}></div>
        </div>

        <div style={styles.supportContent}>
          <div style={styles.smallBadge}>💙 Emotional Support</div>
          <h2 style={styles.sectionTitle} className="responsive-title">
            Seeking Help Is A Sign Of Strength
          </h2>
          <p style={styles.sectionText}>
            You do not have to carry stress, anxiety, or emotional pain alone. Healing begins when
            you allow yourself to be understood, supported, and heard.
          </p>
        </div>
      </section>

      {/* WHY SUPPORT MATTERS */}
      <section style={styles.whySupportSection} className="reveal">
        <h2 style={styles.whySupportTitle} className="responsive-title">
          Why Mental Health Support Matters ❤️
        </h2>
        <div style={styles.whySupportGrid} className="responsive-grid">
          <div style={styles.whyCard}>
            <div style={styles.iconPink}>❌</div>
            <h3 style={styles.whyCardTitle}>Lack of Awareness</h3>
            <p style={styles.whyCardText}>
              Many people don't recognize the signs of mental health struggles, delaying the support
              they need.
            </p>
          </div>

          <div style={styles.whyCard}>
            <div style={styles.iconYellow}>😊</div>
            <h3 style={styles.whyCardTitle}>Fear of Asking for Help</h3>
            <p style={styles.whyCardText}>
              Shame and stigma can prevent individuals from seeking the care they deserve.
            </p>
          </div>

          <div style={styles.whyCard}>
            <div style={styles.iconBlue}>📋</div>
            <h3 style={styles.whyCardTitle}>Silence & Burnout</h3>
            <p style={styles.whyCardText}>
              Left untreated, stress and anxiety can lead to serious physical and emotional
              exhaustion.
            </p>
          </div>
        </div>
      </section>

      {/* BREATH */}
      <section style={styles.breathWrapper}>
        <BreathingSection />
      </section>

      {/* FEATURES */}
      <section style={styles.section} className="reveal">
        <h2 style={styles.sectionTitleCenter} className="responsive-title">
          How We Can Help You 🌿
        </h2>
        <div style={styles.featureGrid} className="responsive-grid">
          {features.map((item, i) => (
            <div key={i} style={styles.featureCard} className="floatCard">
              <div style={styles.featureImgWrap}>
                <img src={item.image} alt="" style={styles.featureImg} />
              </div>
              <div style={styles.featureBody}>
                <h3 style={{ color: "#20353a", margin: "0 0 10px 0" }}>{item.title}</h3>
                <p style={{ color: "#5f6f73", margin: 0, lineHeight: "1.6" }}>{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MODERN TEST SECTION */}
      <section style={styles.modernTestSection} className="reveal responsive-banner-padding">
        <div style={styles.testOverlay}></div>
        <div style={styles.testContent}>
          <h2 style={styles.modernTitle}>Understand Yourself Better</h2>
          <p style={styles.modernText}>
            Learn how stress, emotions, anxiety, and overthinking affect your daily life through
            calming emotional wellness assessments designed to help you heal gently.
          </p>
          <button style={styles.primaryBtn} onClick={() => navigate("/test")}>
            Start Mental Assessment
          </button>
        </div>
      </section>

      {/* BLOG */}
      <section style={styles.blogSection} className="reveal responsive-split-section responsive-reverse-row">
        <div style={styles.blogContent}>
          <h2 style={styles.blogTitle} className="responsive-title">
            Learn About Mental Wellness
          </h2>
          <p style={styles.blogText}>
            Read calming and supportive blogs about stress, burnout, anxiety, emotional wellness and
            healing.
          </p>
          <button style={styles.primaryBtn} onClick={() => navigate("/categories")}>
            Read Blogs
          </button>
        </div>
        <div style={styles.blogImageWrap}>
          <img
            src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1200"
            alt=""
            style={styles.blogImg}
          />
        </div>
      </section>

      {/* REVIEWS */}
      <section style={styles.reviewSection}>
        <h2 style={styles.sectionTitleCenter} className="responsive-title">
          What People Say About Us ✨
        </h2>
        <div style={styles.reviewTrack}>
          {[...reviews, ...reviews].map((review, i) => (
            <div key={i} style={styles.reviewCard}>
              <div style={styles.reviewTop}>
                <img src={review.image} alt="" style={styles.reviewImg} />
                <div>
                  <h4 style={{ margin: "0 0 4px 0", color: "#20353a" }}>{review.name}</h4>
                  <div style={{ fontSize: "12px" }}>⭐⭐⭐⭐⭐</div>
                </div>
              </div>
              <p style={{ color: "#5f6f73", margin: 0, lineHeight: "1.6" }}>{review.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={styles.ctaSection} className="reveal">
        <div style={styles.ctaCard} className="responsive-banner-padding">
          <div style={styles.ctaGlow1}></div>
          <div style={styles.ctaGlow2}></div>
          <div style={styles.ctaFloating1} className="hide-mobile"></div>
          <div style={styles.ctaFloating2} className="hide-mobile"></div>

          <img
            src="https://cdn-icons-png.flaticon.com/512/4320/4320337.png"
            alt=""
            style={styles.ctaImage}
          />
          <h2 style={styles.ctaTitle} className="responsive-title">
            Start Your Mental Wellness Journey 🌿
          </h2>
          <p style={styles.ctaText}>
            You deserve peace, emotional safety, and support. Take your first step toward healing
            with calming resources and caring professionals.
          </p>
          <button style={styles.primaryBtn} onClick={() => navigate("/professionals")}>
            Explore Services
          </button>
        </div>
      </section>
    </div>
  );
};

export default Home;

/* =========================
   STYLES
========================= */
const styles = {
  page: {
    background: "linear-gradient(180deg,#f9fffd,#eefaf6,#f5fbff)",
    fontFamily: "Poppins, sans-serif",
    overflowX: "hidden",
    position: "relative",
  },
  hero: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
    padding: "20px",
  },
  heroBg: {
    position: "absolute",
    inset: 0,
    backgroundSize: "cover",
    backgroundPosition: "center center",
    backgroundRepeat: "no-repeat",
    transition: "opacity 1.2s ease",
    transform: "scale(1)",
  },
  darkOverlay: {
    position: "absolute",
    inset: 0,
    background: "rgba(0,0,0,0.45)",
  },
  heroContent: {
    position: "relative",
    zIndex: 2,
    textAlign: "center",
    maxWidth: "850px",
    color: "white",
  },
  heroTitle: {
    fontSize: "clamp(2.2rem, 7vw, 5.5rem)",
    fontWeight: "700",
    lineHeight: 1.15,
    margin: 0,
  },
  heroSubtitle: {
    fontSize: "clamp(1rem, 2.5vw, 1.25rem)",
    lineHeight: 1.7,
    marginTop: "20px",
    padding: "0 10px",
  },
  cursor: {
    animation: "blink 1s infinite",
  },
  heroButtons: {
    display: "flex",
    justifyContent: "center",
    gap: "15px",
    marginTop: "35px",
    flexWrap: "wrap",
  },
  primaryBtn: {
    padding: "16px 34px",
    borderRadius: "999px",
    border: "none",
    background: "linear-gradient(135deg,#8dddc7,#9fd6ff)",
    color: "white",
    cursor: "pointer",
    fontWeight: "600",
    boxShadow: "0 12px 30px rgba(141,221,199,0.35)",
  },
  secondaryBtn: {
    padding: "16px 34px",
    borderRadius: "999px",
    border: "none",
    background: "rgba(255,255,255,0.92)",
    cursor: "pointer",
    fontWeight: "600",
    color: "#20353a",
  },
  supportSection: {
    gap: "40px",
    alignItems: "center",
    maxWidth: "1200px",
    margin: "0 auto",
    position: "relative",
    zIndex: 2,
  },
  supportImageWrap: {
    position: "relative",
    width: "100%",
  },
  supportImage: {
    width: "100%",
    maxWidth: "480px",
    borderRadius: "35px",
    boxShadow: "0 15px 40px rgba(0,0,0,0.08)",
    display: "block",
    margin: "0 auto",
  },
  smallBadge: {
    display: "inline-block",
    padding: "10px 18px",
    borderRadius: "999px",
    background: "#e6fff5",
    marginBottom: "20px",
    fontSize: "14px",
    fontWeight: "500",
    color: "#20353a",
  },
  sectionTitle: {
    fontSize: "clamp(2rem, 5vw, 3rem)",
    marginBottom: "20px",
    color: "#20353a",
    fontWeight: "700",
    lineHeight: "1.2",
    margin: "0 0 20px 0",
  },
  sectionText: {
    color: "#5f6f73",
    lineHeight: 1.8,
    fontSize: "1.05rem",
    margin: 0,
  },
  breathWrapper: {
    padding: "40px 20px",
  },
  section: {
    maxWidth: "1200px",
    margin: "0 auto",
    position: "relative",
    zIndex: 2,
  },
  sectionTitleCenter: {
    textAlign: "center",
    fontSize: "clamp(2rem, 5vw, 2.8rem)",
    color: "#20353a",
    fontWeight: "700",
    lineHeight: "1.2",
  },
  featureGrid: {
    gap: "30px",
  },
  featureCard: {
    overflow: "hidden",
    borderRadius: "32px",
    background: "white",
    boxShadow: "0 15px 40px rgba(0,0,0,0.06)",
  },
  featureImgWrap: {
    overflow: "hidden",
  },
  featureImg: {
    width: "100%",
    height: "240px",
    objectFit: "cover",
    transition: "0.5s",
  },
  featureBody: {
    padding: "25px",
  },
  modernTestSection: {
    position: "relative",
    margin: "80px auto",
    maxWidth: "1200px",
    borderRadius: "40px",
    overflow: "hidden",
    textAlign: "center",
    backgroundImage: `linear-gradient(rgba(50, 53, 58, 0.45), rgba(11, 24, 39, 0.62)), url("https://media.istockphoto.com/id/1479494606/vector/mental-health-concept.jpg?s=612x612&w=0&k=20&c=frJSKdP-5fNTvhqHEuSFVB47wxMRH_y866ebJhuUTTU=")`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  },
  testOverlay: {
    position: "absolute",
    inset: 0,
    backdropFilter: "blur(2px)",
  },
  testContent: {
    position: "relative",
    zIndex: 2,
    maxWidth: "750px",
    margin: "0 auto",
    color: "white",
  },
  modernTitle: {
    fontSize: "clamp(1.8rem, 5vw, 3.5rem)",
    marginBottom: "20px",
    fontWeight: "700",
    lineHeight: "1.2",
    margin: "0 0 20px 0",
  },
  modernText: {
    lineHeight: 1.8,
    fontSize: "1.05rem",
    opacity: 0.95,
    marginBottom: "35px",
    margin: "0 0 35px 0",
  },
  blogSection: {
    gap: "50px",
    alignItems: "center",
    maxWidth: "1200px",
    margin: "0 auto",
    position: "relative",
    zIndex: 2,
  },
  blogTitle: {
    fontSize: "clamp(2rem, 5vw, 3rem)",
    color: "#20353a",
    fontWeight: "700",
    lineHeight: "1.2",
    margin: "0 0 20px 0",
  },
  blogText: {
    lineHeight: 1.8,
    color: "#5f6f73",
    marginBottom: "30px",
    margin: "0 0 30px 0",
  },
  blogImageWrap: {
    position: "relative",
    width: "100%",
  },
  blogImg: {
    width: "100%",
    maxWidth: "500px",
    borderRadius: "35px",
    display: "block",
    margin: "0 auto",
  },
  reviewSection: {
    padding: "60px 0",
    overflow: "hidden",
  },
  reviewTrack: {
    display: "flex",
    gap: "25px",
    width: "max-content",
    animation: "scrollReviews 30s linear infinite",
    padding: "10px 20px",
  },
  reviewCard: {
    width: "310px",
    background: "rgba(255,255,255,0.85)",
    padding: "25px",
    borderRadius: "30px",
    backdropFilter: "blur(14px)",
    boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
  },
  reviewTop: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    marginBottom: "15px",
  },
  reviewImg: {
    width: "55px",
    height: "55px",
    borderRadius: "50%",
    objectFit: "cover",
  },
  ctaSection: {
    position: "relative",
    zIndex: 2,
  },
  ctaCard: {
    maxWidth: "1100px",
    margin: "0 auto",
    borderRadius: "45px",
    background: "linear-gradient(135deg,#dff7ef,#edf8ff)",
    textAlign: "center",
    position: "relative",
    overflow: "hidden",
  },
  ctaGlow1: {
    position: "absolute",
    width: "300px",
    height: "300px",
    borderRadius: "50%",
    background: "#ffffff",
    filter: "blur(100px)",
    top: "-80px",
    left: "-80px",
  },
  ctaGlow2: {
    position: "absolute",
    width: "300px",
    height: "300px",
    borderRadius: "50%",
    background: "#d8fff5",
    filter: "blur(100px)",
    bottom: "-80px",
    right: "-80px",
  },
  ctaFloating1: {
    position: "absolute",
    width: "180px",
    height: "180px",
    borderRadius: "50%",
    border: "2px solid rgba(255,255,255,0.5)",
    top: "40px",
    right: "80px",
    animation: "floatY 5s ease-in-out infinite",
  },
  ctaFloating2: {
    position: "absolute",
    width: "100px",
    height: "100px",
    borderRadius: "25px",
    background: "rgba(255,255,255,0.3)",
    bottom: "80px",
    left: "80px",
    transform: "rotate(20deg)",
    animation: "floatY 7s ease-in-out infinite",
  },
  ctaImage: {
    width: "140px",
    marginBottom: "25px",
    position: "relative",
    zIndex: 2,
  },
  ctaTitle: {
    fontSize: "clamp(1.8rem, 5vw, 3rem)",
    color: "#20353a",
    fontWeight: "700",
    lineHeight: "1.2",
    position: "relative",
    zIndex: 2,
    margin: "0 0 20px 0",
  },
  ctaText: {
    maxWidth: "720px",
    margin: "0 auto 35px",
    lineHeight: 1.8,
    color: "#5f6f73",
    position: "relative",
    zIndex: 2,
    padding: "0 15px",
  },
  whySupportSection: {
    background: "#f4f7fa",
    position: "relative",
    zIndex: 2,
  },
  whySupportTitle: {
    textAlign: "center",
    fontSize: "clamp(2rem, 5vw, 3rem)",
    fontWeight: "700",
    color: "#13203a",
    lineHeight: "1.2",
  },
  whySupportGrid: {
    maxWidth: "1400px",
    margin: "0 auto",
    gap: "30px",
  },
  whyCard: {
    background: "#fff",
    padding: "35px",
    borderRadius: "30px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
  },
  whyCardTitle: {
    fontSize: "1.5rem",
    color: "#13203a",
    margin: "0 0 15px 0",
    fontWeight: "600",
  },
  whyCardText: {
    color: "#5f6f73",
    lineHeight: "1.7",
    fontSize: "1.05rem",
    margin: 0,
  },
  iconPink: {
    width: "70px",
    height: "70px",
    borderRadius: "22px",
    background: "#ffe5e8",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.8rem",
    marginBottom: "25px",
  },
  iconYellow: {
    width: "70px",
    height: "70px",
    borderRadius: "22px",
    background: "#e0ded5",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.8rem",
    marginBottom: "25px",
  },
  iconBlue: {
    width: "70px",
    height: "70px",
    borderRadius: "22px",
    background: "#dcecff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.8rem",
    marginBottom: "25px",
  },
};

/* =========================
   GLOBAL STYLES & MEDIA QUERIES
========================= */
const style = document.createElement("style");
style.innerHTML = `
*{
  box-sizing:border-box;
  scroll-behavior:smooth;
}

body{
  margin:0;
  padding:0;
  overflow-x:hidden;
}

button{
  transition:0.4s;
}

button:hover{
  transform: translateY(-4px) scale(1.02);
}

img{
  user-select:none;
}

.reveal{
  opacity:0;
  transform: translateY(50px) scale(0.98);
  transition: all 0.8s cubic-bezier(0.22, 1, 0.36, 1);
}

.activeReveal{
  opacity:1;
  transform: translateY(0) scale(1);
}

.fadeUp{
  animation: heroRise 1.2s ease;
}

.floatCard{
  transition:0.5s;
}

.floatCard:hover{
  transform: translateY(-8px);
}

.floatCard:hover img{
  transform:scale(1.05);
}

@keyframes heroRise{
  from{ opacity:0; transform: translateY(40px); }
  to{ opacity:1; transform: translateY(0); }
}

@keyframes blink{
  50%{ opacity:0; }
}

@keyframes floatY{
  0%{ transform: translateY(0px); }
  50%{ transform: translateY(-15px); }
  100%{ transform: translateY(0px); }
}

@keyframes scrollReviews{
  0%{ transform: translateX(0); }
  100%{ transform: translateX(-50%); }
}

/* --- RESPONSIVE DESKTOP & TABLET --- */
.responsive-split-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 100px 40px;
}
.responsive-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
}
.responsive-banner-padding {
  padding: 80px 60px;
}
.responsive-title {
  margin-bottom: 24px;
}

/* --- RESPONSIVE MOBILE OPTIMIZATIONS --- */
@media (max-width: 850px) {
  .responsive-split-section {
    grid-template-columns: 1fr !important;
    padding: 60px 20px !important;
    text-align: center;
  }
  .responsive-reverse-row {
    display: flex;
    flex-direction: column-reverse !important;
  }
  .responsive-title {
    margin-bottom: 16px !important;
    text-align: center;
  }
  .responsive-banner-padding {
    padding: 50px 24px !important;
  }
  .hide-mobile {
    display: none !important;
  }
  /* Center-adjust icons inside support grids under stack mode */
  ${Object.keys(styles).filter(k => k.startsWith('icon')).map(k => `.${k}`).join(', ')},
  div[style*="width: 70px"][style*="height: 70px"] {
    margin-left: auto !important;
    margin-right: auto !important;
  }
}

@media (max-width: 480px) {
  .responsive-banner-padding {
    padding: 40px 16px !important;
    border-radius: 24px !important;
  }
  /* Soften general wrapper spacing to save screen room */
  div[style*="padding: 100px"], section[style*="padding: 100px"] {
    padding-top: 50px !important;
    padding-bottom: 50px !important;
  }
}
`;

document.head.appendChild(style);