import React, { useEffect } from "react";

const About = () => {
  /* REVEAL ANIMATION OBSERVER */
  useEffect(() => {
    const reveals = document.querySelectorAll(".reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("activeReveal");
          }
        });
      },
      {
        threshold: 0.1, // Reduced slightly for better mobile triggering
      }
    );

    reveals.forEach((el) => observer.observe(el));

    return () => {
      reveals.forEach((el) => observer.unobserve(el));
    };
  }, []);

  return (
    <div style={styles.page}>
      {/* BACKGROUND BLOBS */}
      <div style={styles.blob1}></div>
      <div style={styles.blob2}></div>
      <div style={styles.blob3}></div>

      {/* HERO SECTION */}
      <section style={styles.hero} className="reveal responsive-grid hero-padding">
        <div style={styles.heroGlow}></div>

        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle} className="responsive-h1">
            Building A Society
            <br />
            That Understands
            <span style={styles.gradientText}> Mental Health</span>
          </h1>

          <p style={styles.heroText}>
            HiMind is a safe and supportive mental wellness platform created to
            help people understand their emotions, seek support without fear,
            and feel less alone in their struggles.
          </p>
        </div>

        <div style={styles.heroImageWrap}>
          <img
            src="https://cdn-icons-png.flaticon.com/512/4140/4140048.png"
            alt="Mental Wellness Illustration"
            style={styles.heroImage}
          />
        </div>
      </section>

      {/* WHO WE ARE */}
      <section style={styles.section} className="reveal">
        <div style={styles.sectionCardSplit} className="responsive-grid">
          <div style={styles.sectionCardTextSide}>
            <h2 style={styles.sectionTitle} className="responsive-h2">🌸 Who We Are</h2>
            <p style={styles.sectionText}>
              HiMind is more than just a mental health platform.
            </p>
            <p style={styles.sectionText}>
              It is a step toward building a society where mental health is
              understood, supported, and treated with the same importance as
              physical health.
            </p>
            <p style={styles.sectionText}>
              We created HiMind to make mental health awareness and support more
              accessible, affordable, and less intimidating for everyone.
            </p>
          </div>
          <div style={styles.sectionCardImageSide}>
            <img
              src="https://post.healthline.com/wp-content/uploads/2023/01/2729043-Why_Its_Time_to_Shift_the_Focus_to_Mental_Health_in_the_Black_Community-1296x728-Header.jpg"
              alt="Our Supportive Team and Community"
              style={styles.largeEmbeddedImage}
            />
          </div>
        </div>
      </section>

      {/* STORY */}
      <section style={styles.gridSection} className="reveal responsive-grid">
        <div style={styles.storyCard}>
          <h2 style={styles.sectionTitle} className="responsive-h2">📖 Our Story</h2>
          <p style={styles.sectionText}>
            In today’s world, people silently carry stress, anxiety, emotional
            burnout, loneliness, and pressure.
          </p>
          <p style={styles.sectionText}>
            Many never seek help because of fear, stigma, lack of awareness, or
            financial barriers.
          </p>
          <p style={styles.sectionText}>
            HiMind was created to change that.
          </p>
        </div>

        <div style={styles.imageCard}>
          <img
            src="https://alexquigley.co.uk/content/images/size/w2800/2024/04/marcos-paulo-prado-tcyW6Im5Uug-unsplash.jpg"
            alt="Calm reflective landscape representing hope"
            style={styles.storyRealImage}
          />
        </div>
      </section>

      {/* MISSION & VISION */}
      <section style={styles.cardsGrid} className="reveal responsive-grid-three">
        <div style={styles.infoCard}>
          <div style={styles.cardImageContainer}>
            <img 
              src="https://www.churchleadership.com/wp-content/uploads/2021/03/how-to-stay-focused-on-your-mission.png" 
              alt="Hands creating a heart shape together" 
              style={styles.cardRealImage}
            />
          </div>
          <h3 style={styles.cardTitle}>Our Mission</h3>
          <p style={styles.cardText}>
            To spread awareness, reduce stigma, encourage early understanding,
            and make mental health support accessible and affordable for everyone.
          </p>
        </div>

        <div style={styles.infoCard}>
          <div style={styles.cardImageContainer}>
            <img 
              src="https://img.lb.wbmdstatic.com/vim/live/webmd/consumer_assets/site_images/article_thumbnails/blog_posts/diabetes/1800x1200_young_woman_looks_out_to_view_lakeshore.jpg?resize=750px:*&output-quality=75" 
              alt="Serene horizon symbolizing a global healthy vision" 
              style={styles.cardRealImage}
            />
          </div>
          <h3 style={styles.cardTitle}>Our Vision</h3>
          <p style={styles.cardText}>
            A society where mental health conversations are normal and no one
            suffers silently without support.
          </p>
        </div>
      </section>

      {/* HOW WE HELP */}
      <section style={styles.section} className="reveal">
        <h2 style={styles.sectionTitleCenter} className="responsive-h2">💡 How We Help</h2>

        <div style={styles.helpGrid} className="responsive-help-grid">
          <div style={styles.helpCard} className="help-card-hover">
            <img 
              src="https://cdn-icons-png.flaticon.com/512/3068/3068321.png" 
              alt="Assessment Icon" 
              style={styles.helpIconImage} 
            />
            <h3 style={styles.helpCardTitle}>Self-Assessments</h3>
            <p style={styles.helpCardText}>
              Helping users identify possible concerns early.
            </p>
          </div>

          <div style={styles.helpCard} className="help-card-hover">
            <img 
              src="https://cdn-icons-png.flaticon.com/512/2232/2232688.png" 
              alt="Awareness Icon" 
              style={styles.helpIconImage} 
            />
            <h3 style={styles.helpCardTitle}>Awareness</h3>
            <p style={styles.helpCardText}>
              Reliable educational mental health content.
            </p>
          </div>

          <div style={styles.helpCard} className="help-card-hover">
            <img 
              src="https://cdn-icons-png.flaticon.com/512/2750/2750657.png" 
              alt="Professional Icon" 
              style={styles.helpIconImage} 
            />
            <h3 style={styles.helpCardTitle}>Professional Guidance</h3>
            <p style={styles.helpCardText}>
              Connecting users with suitable specialists.
            </p>
          </div>

          <div style={styles.helpCard} className="help-card-hover">
            <img 
              src="https://cdn-icons-png.flaticon.com/512/1995/1995574.png" 
              alt="Affordable Icon" 
              style={styles.helpIconImage} 
            />
            <h3 style={styles.helpCardTitle}>Affordable Support</h3>
            <p style={styles.helpCardText}>
              Making therapy more approachable financially.
            </p>
          </div>
        </div>
      </section>

      {/* TEAM */}
      <section style={styles.section} className="reveal">
        <div style={styles.teamCard} className="responsive-grid">
          <div style={styles.teamImageSide}>
            <img
              src="https://woc.aises.org/sites/default/files/styles/image730x495/public/February2020-Professional-Illo-BLOGPOST-FNL.jpg?itok=oFlizbCn"
              alt="Caring and passionate team working together"
              style={styles.teamRealImage}
            />
          </div>

          <div>
            <h2 style={styles.sectionTitle} className="responsive-h2">💙 A Team That Cares</h2>
            <p style={styles.sectionText}>
              HiMind is built by passionate people who believe technology can
              create positive social change.
            </p>
            <p style={styles.sectionText}>
              Our goal is not only to create a website — but to build a platform
              that genuinely helps people feel heard, supported, and emotionally
              safe.
            </p>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section style={styles.finalSection} className="reveal final-padding">
        <h2 style={styles.finalTitle} className="responsive-h1">Every Mind Deserves Care 💚</h2>
        <p style={styles.finalText}>
          Small conversations can create big change. Together, we can build a
          more understanding and emotionally aware society.
          </p>
      </section>
    </div>
  );
};

export default About;

/* =========================
   STYLES (MAIN OBJECT)
========================= */
const styles = {
  page: {
    minHeight: "100vh",
    padding: "40px 20px",
    background: "linear-gradient(180deg,#f8fffb,#eef7ff,#fffdf9)",
    fontFamily: "Poppins, sans-serif",
    overflowX: "hidden", // Prevents sideways layout breaking on mobile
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
    zIndex: 0,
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
    zIndex: 0,
  },
  blob3: {
    position: "fixed",
    width: "220px",
    height: "220px",
    borderRadius: "50%",
    background: "#fff2dc",
    top: "40%",
    left: "50%",
    filter: "blur(90px)",
    zIndex: 0,
  },
  hero: {
    maxWidth: "1200px",
    margin: "0 auto 80px",
    borderRadius: "40px",
    alignItems: "center",
    gap: "40px",
    background: "rgba(255,255,255,0.22)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255,255,255,0.25)",
    position: "relative",
    overflow: "hidden",
    zIndex: 1,
  },
  heroGlow: {
    position: "absolute",
    width: "300px",
    height: "300px",
    borderRadius: "50%",
    background: "#dffff3",
    right: "-100px",
    top: "-100px",
    filter: "blur(100px)",
    zIndex: -1,
  },
  heroContent: {
    zIndex: 2,
  },
  heroTitle: {
    fontSize: "64px",
    lineHeight: "1.15",
    color: "#20353a",
    marginBottom: "25px",
    marginTop: 0,
  },
  gradientText: {
    background: "linear-gradient(135deg,#6cc6a6,#7cbcff)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  heroText: {
    fontSize: "18px",
    lineHeight: "1.9",
    color: "#607176",
    maxWidth: "650px",
    margin: 0,
  },
  heroImageWrap: {
    textAlign: "center",
    display: "flex",
    justifyContent: "center",
  },
  heroImage: {
    width: "100%",
    maxWidth: "340px",
    height: "auto",
    animation: "floatY 5s ease infinite",
  },
  section: {
    maxWidth: "1100px",
    margin: "0 auto 70px",
    position: "relative",
    zIndex: 1,
  },
  sectionCardSplit: {
    padding: "5%",
    borderRadius: "35px",
    background: "rgba(255,255,255,0.22)",
    backdropFilter: "blur(18px)",
    border: "1px solid rgba(255,255,255,0.2)",
    gap: "40px",
    alignItems: "center",
  },
  sectionCardTextSide: {},
  sectionCardImageSide: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  largeEmbeddedImage: {
    width: "100%",
    maxWidth: "480px",
    height: "auto",
    aspectRatio: "4/3",
    objectFit: "cover",
    borderRadius: "32px",
    boxShadow: "0 20px 40px rgba(96, 121, 114, 0.12)",
  },
  sectionTitle: {
    fontSize: "38px",
    marginBottom: "20px",
    color: "#20353a",
    marginTop: 0,
  },
  sectionTitleCenter: {
    textAlign: "center",
    fontSize: "42px",
    marginBottom: "40px",
    color: "#20353a",
    marginTop: 0,
  },
  sectionText: {
    color: "#607176",
    lineHeight: "1.9",
    marginBottom: "20px",
    fontSize: "17px",
  },
  gridSection: {
    maxWidth: "1100px",
    margin: "0 auto 70px",
    gap: "35px",
    alignItems: "center",
    position: "relative",
    zIndex: 1,
  },
  storyCard: {
    padding: "5%",
    borderRadius: "35px",
    background: "rgba(255, 255, 255, 0.22)",
    backdropFilter: "blur(18px)",
    border: "1px solid rgba(255,255,255,0.2)",
  },
  imageCard: {
    textAlign: "center",
    display: "flex",
    justifyContent: "center",
  },
  storyRealImage: {
    width: "100%",
    maxWidth: "500px",
    height: "auto",
    aspectRatio: "4/3",
    objectFit: "cover",
    borderRadius: "32px",
    boxShadow: "0 20px 40px rgba(96, 121, 114, 0.12)",
  },
  cardsGrid: {
    maxWidth: "1100px",
    margin: "0 auto 70px",
    gap: "25px",
    position: "relative",
    zIndex: 1,
  },
  infoCard: {
    padding: "35px 25px",
    borderRadius: "35px",
    textAlign: "center",
    background: "rgba(255, 255, 255, 0.22)",
    backdropFilter: "blur(18px)",
    border: "1px solid rgba(255,255,255,0.2)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  cardImageContainer: {
    width: "100%",
    height: "auto",
    aspectRatio: "16/10",
    borderRadius: "24px",
    overflow: "hidden",
    marginBottom: "25px",
  },
  cardRealImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  cardTitle: {
    marginBottom: "14px",
    fontSize: "26px",
    color: "#20353a",
    marginTop: 0,
  },
  cardText: {
    color: "#607176",
    lineHeight: "1.8",
    margin: 0,
    fontSize: "15.5px",
  },
  helpGrid: {
    gap: "25px",
  },
  helpCard: {
    padding: "35px 25px",
    borderRadius: "28px",
    textAlign: "center",
    background: "rgba(175, 214, 227, 0.22)",
    backdropFilter: "blur(18px)",
    border: "1px solid rgba(175, 214, 227, 0.15)",
    transition: "transform 0.3s ease, box-shadow 0.3s ease",
  },
  helpIconImage: {
    width: "65px",
    height: "65px",
    objectFit: "contain",
    marginBottom: "20px",
  },
  helpCardTitle: {
    fontSize: "20px",
    color: "#20353a",
    marginBottom: "12px",
    marginTop: 0,
    fontWeight: "600",
  },
  helpCardText: {
    fontSize: "15px",
    color: "#607176",
    lineHeight: "1.6",
    margin: 0,
  },
  teamCard: {
    padding: "5%",
    borderRadius: "35px",
    gap: "30px",
    alignItems: "center",
    background: "rgba(255,255,255,0.22)",
    backdropFilter: "blur(18px)",
    border: "1px solid rgba(255,255,255,0.2)",
  },
  teamImageSide: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  teamRealImage: {
    width: "100%",
    maxWidth: "480px",
    height: "auto",
    aspectRatio: "4/3",
    objectFit: "cover",
    borderRadius: "32px",
    boxShadow: "0 20px 40px rgba(96, 121, 114, 0.12)",
  },
  finalSection: {
    maxWidth: "1000px",
    margin: "0 auto 50px",
    textAlign: "center",
    borderRadius: "40px",
    background: "linear-gradient(135deg,#dff9f2,#eef7ff)",
    position: "relative",
    zIndex: 1,
  },
  finalTitle: {
    fontSize: "52px",
    marginBottom: "20px",
    color: "#20353a",
    marginTop: 0,
  },
  finalText: {
    maxWidth: "700px",
    margin: "0 auto",
    lineHeight: "1.9",
    color: "#607176",
    fontSize: "18px",
  },
};

/* =========================
   STYLESHEET INJECTION
========================= */
const style = document.createElement("style");
style.innerHTML = `
  * {
    box-sizing: border-box;
  }

  /* BASE GRID SYSTEMS */
  .responsive-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .responsive-grid-three {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .responsive-help-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  /* PADDING VARIATIONS */
  .hero-padding { padding: 70px; }
  .final-padding { padding: 70px; }

  /* RISE UP TRANSITION HARDWARE LOGIC */
  .reveal {
    opacity: 0;
    transform: translateY(60px) scale(0.98);
    transition: transform 0.8s cubic-bezier(0.215, 0.610, 0.355, 1.000), 
                opacity 0.8s cubic-bezier(0.215, 0.610, 0.355, 1.000);
    will-change: transform, opacity;
  }

  .activeReveal {
    opacity: 1;
    transform: translateY(0) scale(1);
  }

  /* HOVER EFFECTS VIA STANDARD CSS MAPPING */
  .help-card-hover:hover {
    transform: translateY(-6px);
    box-shadow: 0 15px 30px rgba(135, 182, 198, 0.25);
  }

  @keyframes floatY {
    0% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
    100% { transform: translateY(0px); }
  }

  /* MEDIA QUERIES FOR COMPREHENSIVE RESPONSIVENESS */
  @media(max-width: 992px) {
    .responsive-help-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    }
  }

  @media(max-width: 768px) {
    .responsive-grid, .responsive-grid-three, .responsive-help-grid {
      grid-template-columns: 1fr !important;
    }
    .responsive-h1 { font-size: 36px !important; }
    .responsive-h2 { font-size: 28px !important; }
    .hero-padding { padding: 40px 20px !important; }
    .final-padding { padding: 40px 20px !important; }
  }
`;

if (typeof document !== "undefined" && !document.getElementById("about-page-style")) {
  style.id = "about-page-style";
  document.head.appendChild(style);
}