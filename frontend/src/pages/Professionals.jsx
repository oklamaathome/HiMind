import { API_BASE } from "../services/api";
// Professionals.jsx
// Professionals.jsx

import React, {
  useEffect,
  useState,
  useContext,
} from "react";

import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import Hero from "../components/Hero";

const Professionals = () => {

  const { user, isLoggedIn } = useContext(AuthContext);
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [openFaq, setOpenFaq] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* =========================
     HERO SLIDER
  ========================= */

  const heroImages = [
    "https://i0.wp.com/post.medicalnewstoday.com/wp-content/uploads/sites/3/2020/10/GettyImages-1207514066_header-1024x575.jpg?w=1155&h=1528",
    "https://images.unsplash.com/photo-1493836512294-502baa1986e2?q=80&w=1400",
    "https://www.toplinemd.com/carreras-medical-center/wp-content/uploads/sites/12/2020/07/How-to-Choose-a-Mental-Health-Professional.jpg",
    "https://onlinecounselingprograms.com/wp-content/uploads/sites/52/2021/04/10470_hero.jpeg?w=768",
  ];

  const [currentHero, setCurrentHero] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHero((prev) => (prev + 1) % heroImages.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  /* =========================
     LOAD SERVICES (FIXED)
  ========================= */

  useEffect(() => {

    const fetchServices = async () => {
      try {
        setLoading(true);

        const res = await fetch(`${API_BASE}/api/services`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to load services");
        }

        // FIX: normalize fields (serviceName vs title issue)
        const cleaned = (data.services || []).map((s) => ({
          id: s._id,
          title: s.serviceName || s.title || "Untitled Service",
          speciality: s.speciality || "General",
          description: s.description || "No description provided",
          price: s.price || 0,
        }));

        setServices(cleaned);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();

  }, []);

  /* =========================
     BOOKING
  ========================= */

  const handleBooking = (path) => {
    if (!isLoggedIn || !user) {
      navigate("/auth");
      return;
    }
    navigate(path);
  };

  /* =========================
     FAQ
  ========================= */

  const faqs = [
    {
      q: "How do online sessions work?",
      a: "You can book a session and connect with a professional through a secure online platform.",
    },
    {
      q: "Are consultations private?",
      a: "Yes. Everything is fully confidential and secure.",
    },
    {
      q: "Can I choose therapy type?",
      a: "Yes, CBT, trauma therapy, anxiety support and more are available.",
    },
    {
      q: "What payment methods are available?",
      a: "We support JazzCash, Easypaisa, cards and bank transfer.",
    },
  ];

  return (
    <div style={styles.page}>

      {/* HERO */}
      <section style={styles.hero}>

        {heroImages.map((img, index) => (
          <div
            key={index}
            style={{
              ...styles.heroBg,
              backgroundImage: `url(${img})`,
              opacity: index === currentHero ? 1 : 0,
            }}
          />
        ))}

        <div style={styles.overlay}></div>

        <div style={styles.heroContent}>
          

          <h1 style={styles.heroTitle}>
            Find Trusted Mental Health Professionals
          </h1>

          <p style={styles.heroText}>
            Book safe and supportive therapy sessions with certified professionals.
          </p>

          
         
        </div>

      </section>


      {/* SERVICES */}
      <section style={styles.servicesSection}>

        <div style={styles.sectionTop}>
          
          <h2 style={styles.sectionTitle}>Explore Therapy Services</h2>
          <p style={styles.sectionText}>Choose the support that feels right for you.</p>
        </div>

        {loading ? (
          <div style={styles.empty}>Loading services...</div>
        ) : error ? (
          <div style={styles.empty}>{error}</div>
        ) : services.length === 0 ? (
          <div style={styles.empty}>No services available yet 🌱</div>
        ) : (
          <div style={styles.grid}>

            {services.map((service) => (
              <div key={service.id} style={styles.card}>

                <div style={styles.cardGlow}></div>

                <div style={styles.speciality}>
                  {service.speciality}
                </div>

                <h3 style={styles.cardTitle}>
                  {service.title}
                </h3>

                <p style={styles.cardDesc}>
                  {service.description}
                </p>

                <div style={styles.bottom}>

                  <div style={styles.price}>
                    PKR {service.price}
                  </div>

                  <div style={styles.actions}>

                    <button
                      style={styles.bookBtn}
                      onClick={() => handleBooking("/book-session")}
                    >
                      Book Session
                    </button>

                    <button
                      style={styles.consultBtn}
                      onClick={() => handleBooking("/book-consultation")}
                    >
                      Consultation
                    </button>

                  </div>

                </div>

              </div>
            ))}

          </div>
        )}

      </section>

      {/* FAQ */}
      <section style={styles.faqSection}>

        <div style={styles.sectionTop}>
          <span style={styles.tag}>❓ FAQs</span>
          <h2 style={styles.sectionTitle}>Frequently Asked Questions</h2>
        </div>

        {faqs.map((faq, index) => (
          <div key={index} style={styles.faqCard}>

            <div
              style={styles.faqTop}
              onClick={() =>
                setOpenFaq(openFaq === index ? null : index)
              }
            >
              <h3 style={styles.faqQ}>{faq.q}</h3>
              <span style={styles.faqIcon}>
                {openFaq === index ? "−" : "+"}
              </span>
            </div>

            {openFaq === index && (
              <p style={styles.faqA}>{faq.a}</p>
            )}

          </div>
        ))}

      </section>

    </div>
  );
};

export default Professionals;

/* =========================
   STYLES
========================= */

const styles = {

  page: {
    minHeight: "100vh",
    background:
      "linear-gradient(180deg,#f6fffb,#f4fbff,#fffdf7)",
    fontFamily:
      "Poppins, sans-serif",
    overflow: "hidden",
    position: "relative",
  },

  blob1: {
    position: "absolute",
    width: "300px",
    height: "300px",
    background: "#dffcf2",
    borderRadius: "50%",
    filter: "blur(100px)",
    top: "-100px",
    left: "-80px",
    zIndex: 0,
  },

  blob2: {
    position: "absolute",
    width: "300px",
    height: "300px",
    background: "#dcefff",
    borderRadius: "50%",
    filter: "blur(100px)",
    bottom: "-100px",
    right: "-80px",
    zIndex: 0,
  },

  /* HERO */

  hero: {
    height: "92vh",
    position: "relative",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  heroBg: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundSize: "cover",
    backgroundPosition: "center",
    transition:
      "opacity 1.5s ease-in-out",
  },

  overlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    background:
      "linear-gradient(135deg, rgba(0,0,0,0.55), rgba(0,0,0,0.25))",
  },

  heroContent: {
    position: "relative",
    zIndex: 2,
    textAlign: "center",
    color: "white",
    maxWidth: "820px",
    padding: "20px",
    animation:
      "fadeUp 1s ease",
  },

  heroBadge: {
    display: "inline-block",
    padding: "10px 18px",
    borderRadius: "999px",
    background:
      "rgba(255,255,255,0.2)",
    backdropFilter: "blur(10px)",
    marginBottom: "25px",
    fontSize: "14px",
  },

  heroTitle: {
    fontSize: "58px",
    lineHeight: "1.2",
    marginBottom: "20px",
    fontWeight: "700",
  },

  heroText: {
    fontSize: "18px",
    lineHeight: "1.8",
    opacity: 0.95,
  },

  heroButtons: {
    display: "flex",
    justifyContent: "center",
    gap: "16px",
    marginTop: "35px",
    flexWrap: "wrap",
  },

  primaryBtn: {
    padding: "15px 30px",
    border: "none",
    borderRadius: "50px",
    background:
      "linear-gradient(135deg,#8fd3c1,#a6d7ff)",
    color: "white",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "15px",
    boxShadow:
      "0 10px 25px rgba(143,211,193,0.4)",
    transition: "0.3s",
  },

  secondaryBtn: {
    padding: "15px 30px",
    borderRadius: "50px",
    border:
      "1px solid rgba(255,255,255,0.5)",
    background:
      "rgba(255,255,255,0.12)",
    color: "white",
    backdropFilter: "blur(10px)",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "15px",
  },

  /* FEATURES */

  features: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(250px,1fr))",
    gap: "25px",
    padding: "80px 40px 40px",
    position: "relative",
    zIndex: 2,
  },

  featureCard: {
    background:
      "rgba(255,255,255,0.75)",
    backdropFilter: "blur(14px)",
    borderRadius: "28px",
    padding: "35px",
    textAlign: "center",
    boxShadow:
      "0 15px 35px rgba(0,0,0,0.05)",
    transition: "0.4s",
  },

  icon: {
    fontSize: "42px",
    marginBottom: "15px",
  },

  /* SECTION */

  servicesSection: {
    padding: "40px",
    position: "relative",
    zIndex: 2,
  },

  sectionTop: {
    textAlign: "center",
    marginBottom: "40px",
  },

  tag: {
    display: "inline-block",
    padding: "10px 18px",
    borderRadius: "999px",
    background:
      "rgba(255,255,255,0.8)",
    color: "#4e6663",
    marginBottom: "15px",
    fontSize: "14px",
  },

  sectionTitle: {
    fontSize: "38px",
    color: "#263238",
    marginBottom: "12px",
  },

  sectionText: {
    color: "#6c7a80",
    fontSize: "16px",
  },

  /* GRID */

  grid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(320px,1fr))",
    gap: "28px",
  },

  card: {
    position: "relative",
    overflow: "hidden",
    background:
      "rgba(255,255,255,0.78)",
    backdropFilter: "blur(18px)",
    borderRadius: "28px",
    padding: "30px",
    boxShadow:
      "0 15px 35px rgba(0,0,0,0.06)",
    transition: "0.4s",
  },

  cardGlow: {
    position: "absolute",
    width: "200px",
    height: "200px",
    background: "#dffcf2",
    borderRadius: "50%",
    filter: "blur(80px)",
    top: "-80px",
    right: "-80px",
  },

  speciality: {
    display: "inline-block",
    padding: "8px 15px",
    borderRadius: "999px",
    background:
      "linear-gradient(135deg,#dffcf2,#e8f3ff)",
    color: "#46615c",
    fontSize: "13px",
    fontWeight: "600",
    marginBottom: "20px",
  },

  cardTitle: {
    fontSize: "24px",
    color: "#263238",
    marginBottom: "12px",
  },

  cardDesc: {
    color: "#6b7b80",
    lineHeight: "1.8",
    fontSize: "15px",
  },

  bottom: {
    marginTop: "30px",
  },

  price: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#263238",
    marginBottom: "20px",
  },

  actions: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },

  bookBtn: {
    padding: "12px 20px",
    border: "none",
    borderRadius: "14px",
    background:
      "linear-gradient(135deg,#8fd3c1,#a6d7ff)",
    color: "white",
    cursor: "pointer",
    fontWeight: "600",
  },

  consultBtn: {
    padding: "12px 20px",
    borderRadius: "14px",
    border:
      "1px solid #b7d9d2",
    background: "white",
    color: "#4b6661",
    cursor: "pointer",
    fontWeight: "600",
  },

  empty: {
    textAlign: "center",
    padding: "50px",
    borderRadius: "24px",
    background:
      "rgba(255,255,255,0.75)",
    color: "#6b7b80",
  },

  /* FAQ */

  faqSection: {
    padding: "40px 40px 80px",
    position: "relative",
    zIndex: 2,
  },

  faqCard: {
    background:
      "rgba(255,255,255,0.78)",
    backdropFilter: "blur(14px)",
    borderRadius: "22px",
    marginBottom: "18px",
    overflow: "hidden",
    boxShadow:
      "0 10px 25px rgba(0,0,0,0.05)",
  },

  faqTop: {
    padding: "24px",
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
    cursor: "pointer",
  },

  faqQ: {
    color: "#263238",
    fontSize: "18px",
  },

  faqIcon: {
    fontSize: "28px",
    color: "#7aaea3",
  },

  faqA: {
    padding:
      "0 24px 24px 24px",
    color: "#6b7b80",
    lineHeight: "1.8",
  },

};