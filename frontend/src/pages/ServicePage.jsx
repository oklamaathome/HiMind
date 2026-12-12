import { API_BASE } from "../services/api";
import React, {
  useContext,
  useEffect,
  useState,
} from "react";

import { AuthContext } from "../context/AuthContext";
import Hero from "../components/Hero";

const ServicePage = () => {
  const { user } = useContext(AuthContext);

  /* =========================
      STATES
  ========================= */

  const [services, setServices] = useState([]);
  const [currentHero, setCurrentHero] = useState(0);

  const [form, setForm] = useState({
    fullName: user?.name || "",
    speciality: "",
    serviceName: "",
    description: "",
    price: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /* =========================
      HERO IMAGES
  ========================= */

  const heroImages = [
    "https://static.vecteezy.com/system/resources/thumbnails/011/882/178/small/enjoying-life-concept-harmony-and-positive-mind-hand-setting-white-natural-stone-stack-to-balance-balancing-body-mind-soul-and-spirit-mental-health-practice-photo.jpg",
    "https://img.freepik.com/free-photo/top-view-health-still-life-with-copy-space_23-2148854041.jpg?semt=ais_hybrid&w=740&q=80",
    "https://apibhs.com/wp-content/uploads/2020/01/mental-health23.jpg",
  ];

  /* =========================
      HERO SLIDER
  ========================= */

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHero((prev) => (prev + 1) % heroImages.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  /* =========================
      LOAD SERVICES
  ========================= */

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/services`);
        const data = await res.json();

        if (data.success) {
          setServices(data.services);
        }
      } catch (err) {
        console.log(err);
      }
    };

    fetchServices();
  }, []);

  /* =========================
      ACCESS CONTROL
  ========================= */

  if (!user || user.role !== "professional") {
    return (
      <div style={styles.blockPage}>
        <div style={styles.blockCard}>
          <h1>🌿 Professionals Only</h1>
          <p>
            This page is only accessible to mental health professionals.
          </p>
        </div>
      </div>
    );
  }

  /* =========================
      INPUT CHANGE
  ========================= */

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  /* =========================
      SUBMIT WITH VALIDATION
  ========================= */

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // 1. All fields filled check
    if (
      !form.fullName.trim() ||
      !form.speciality ||
      !form.serviceName.trim() ||
      !form.description.trim() ||
      !form.price
    ) {
      return setError("Please fill all required fields 🌿");
    }

    // 2. Full name validation (Only letters and spaces allowed)
    const nameRegex = /^[A-Za-z\s]+$/;
    if (!nameRegex.test(form.fullName)) {
      return setError("Professional Full Name can only contain letters and spaces.");
    }

    // 3. Price validation (Must be between 500 and 10000 PKR)
    const numericPrice = Number(form.price);
    if (numericPrice < 500 || numericPrice > 10000) {
      return setError("Price must be between 500 PKR and 10,000 PKR.");
    }

    try {
      const res = await fetch(`${API_BASE}/api/services`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        return setError(data.message);
      }

      setServices([data.service, ...services]);
      setSuccess("Service added successfully 🌸");

      /* RESET FORM */
      setForm({
        fullName: user?.name || "",
        speciality: "",
        serviceName: "",
        description: "",
        price: "",
      });
    } catch (err) {
      setError("Server error. Please try again.");
    }
  };

  /* =========================
      DELETE
  ========================= */

  const deleteService = async (id) => {
    try {
      await fetch(`${API_BASE}/api/services/${id}`, {
        method: "DELETE",
      });

      setServices(services.filter((s) => s._id !== id));
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div style={styles.page}>
      {/* BACKGROUND DECORATIVE BLOBS */}
      <div style={styles.blob1}></div>
      <div style={styles.blob2}></div>

      {/* 1. DEEP AND IMMERSIVE HERO SECTION */}
      <div style={styles.hero}>
        {heroImages.map((img, index) => (
          <div
            key={index}
            style={{
              ...styles.heroBg,
              backgroundImage: `url(${img})`,
              opacity: currentHero === index ? 1 : 0,
            }}
          />
        ))}

        <div style={styles.overlay}></div>

        <div style={styles.heroContent}>
          <h1 style={styles.title}>Welcome, {user.name} 🌿</h1>
          <p style={styles.subtitle}>
            Create peaceful healing services and help people feel emotionally
            safe, supported, and calm.
          </p>
        </div>
      </div>

      <div style={styles.mainContainer}>
        
        {/* 2. MIDDLE SECTION: ADD SERVICES (LEFT COPY, RIGHT FORM) */}
        <div style={styles.formSectionGrid}>
          
          {/* LEFT SIDE: HEADLINE AND VALUE PROPOSITION COPY */}
          <div style={styles.introSide}>
            <span style={styles.overline}>Expand Your Practice</span>
            <h2 style={styles.mainSectionHeading}>Add New Services ✨</h2>
            <p style={styles.brandMainCopy}>
              We provide valuable and affordable mental health services. Share your 
              expertise and create welcoming options tailored directly to your clients' 
              emotional wellness journeys.
            </p>
          </div>

          {/* RIGHT SIDE: CLEAN COMPACT FORM CARD */}
          <div style={styles.formContainerSide}>
            <div style={styles.formCard}>
              <h3 style={styles.formTitle}>Provide New Service 🌸</h3>

              {error && <div style={styles.error}>{error}</div>}
              {success && <div style={styles.success}>{success}</div>}

              <form onSubmit={handleSubmit}>
                <input
                  type="text"
                  name="fullName"
                  placeholder="Professional Full Name"
                  value={form.fullName}
                  onChange={handleChange}
                  style={styles.input}
                />

                <select
                  name="speciality"
                  value={form.speciality}
                  onChange={handleChange}
                  style={styles.input}
                >
                  <option value="">Select Speciality</option>
                  <option>Anxiety Therapy</option>
                  <option>Depression Therapy</option>
                  <option>PTSD Therapy</option>
                  <option>OCD Therapy</option>
                  <option>Trauma Therapy</option>
                  <option>Couples Therapy</option>
                  <option>Stress Management</option>
                  <option>CBT Therapy</option>
                </select>

                <input
                  type="text"
                  name="serviceName"
                  placeholder="Service Name"
                  value={form.serviceName}
                  onChange={handleChange}
                  style={styles.input}
                />

                <textarea
                  name="description"
                  placeholder="Describe your service..."
                  value={form.description}
                  onChange={handleChange}
                  style={styles.textarea}
                />

                <input
                  type="number"
                  name="price"
                  placeholder="Price (PKR)"
                  value={form.price}
                  onChange={handleChange}
                  style={styles.input}
                />

                <button style={styles.button}>Add Service 🌿</button>
              </form>
            </div>
          </div>
        </div>

        {/* 3. BOTTOM SECTION: DISPLAY ALL THE SERVICES ADDED */}
        <div style={styles.servicesSection}>
          <div style={styles.servicesHeaderContainer}>
            <h2 style={styles.listTitle}>Your Healing Services 🌱</h2>
            <div style={styles.headingDivider}></div>
          </div>

          {services.length === 0 ? (
            <div style={styles.empty}>No services added yet 🌿</div>
          ) : (
            <div style={styles.servicesGrid}>
              {services.map((s) => (
                <div key={s._id} style={styles.card}>
                  <div style={styles.cardLeftContent}>
                    <div style={styles.avatar}>🌸</div>
                    <h3 style={styles.cardTitle}>{s.serviceName}</h3>
                    <p style={styles.cardSpeciality}>{s.speciality}</p>
                    <p style={styles.cardDesc}>{s.description}</p>
                    <p style={styles.cardName}>By {s.fullName}</p>
                  </div>

                  <div style={styles.cardRightContent}>
                    <div style={styles.price}>PKR {s.price}</div>
                    <button
                      onClick={() => deleteService(s._id)}
                      style={styles.deleteBtn}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default ServicePage;

/* =========================
    STYLES (CALMING THEME)
========================= */

const styles = {
  page: {
    minHeight: "100vh",
    padding: "30px",
    background: "linear-gradient(135deg,#f7fffb,#eef8ff,#fffaf5)",
    fontFamily: "Poppins, sans-serif",
    position: "relative",
    overflow: "hidden",
  },

 

  blob2: {
    position: "absolute",
    width: "450px",
    height: "450px",
    background: "#588cbd",
    borderRadius: "50%",
    filter: "blur(100px)",
    bottom: "20%",
    right: "-150px",
    zIndex: 1,
  },

  // Expanded high-impact full-bleed hero container
  hero: {
    position: "relative",
    height: "520px", 
    width: "100vw",
    marginLeft: "-30px",
    marginTop: "-30px",
    overflow: "hidden",
    marginBottom: "60px",
  },

  heroBg: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundSize: "cover",
    backgroundPosition: "center",
    transition: "opacity 1.5s ease-in-out",
  },

  overlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    background: "linear-gradient(rgba(0,0,0,0.38), rgba(0,0,0,0.25))",
  },

  heroContent: {
    position: "relative",
    zIndex: 2,
    height: "100%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    color: "white",
    textAlign: "center",
    padding: "20px",
  },

  title: {
    fontSize: "52px",
    fontWeight: "700",
    marginBottom: "18px",
    letterSpacing: "-0.5px",
  },

  subtitle: {
    maxWidth: "720px",
    lineHeight: "1.8",
    fontSize: "19px",
    opacity: 0.95,
    fontWeight: "300",
  },

  mainContainer: {
    position: "relative",
    zIndex: 2,
    maxWidth: "1300px",
    margin: "0 auto",
  },

  // Middle Section Structural Grid Layout
  formSectionGrid: {
    display: "grid",
    gridTemplateColumns: "1.1fr 1fr",
    gap: "60px",
    alignItems: "center",
    marginBottom: "80px",
  },

  introSide: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },

  overline: {
    color: "#4CAF90",
    textTransform: "uppercase",
    fontSize: "14px",
    fontWeight: "600",
    letterSpacing: "2px",
    marginBottom: "10px",
  },

  mainSectionHeading: {
    fontSize: "38px",
    color: "#24343a",
    margin: "0 0 20px 0",
    fontWeight: "700",
  },

  brandMainCopy: {
    fontSize: "18px",
    color: "#5c6e73",
    lineHeight: "1.8",
    margin: 0,
  },

  formContainerSide: {
    display: "flex",
    flexDirection: "column",
  },

  formCard: {
    background: "rgba(255,255,255,0.8)",
    backdropFilter: "blur(20px)",
    padding: "35px",
    borderRadius: "28px",
    boxShadow: "0 20px 40px rgba(36,52,58,0.05)",
    border: "1px solid rgba(255,255,255,0.5)",
  },

  formTitle: {
    marginBottom: "22px",
    color: "#24343a",
    fontSize: "22px",
    fontWeight: "600",
    marginTop: "0px",
  },

  input: {
    width: "100%",
    padding: "15px",
    borderRadius: "14px",
    border: "1px solid #dbe6e0",
    marginBottom: "15px",
    outline: "none",
    fontSize: "14px",
    background: "rgba(255,255,255,0.9)",
    boxSizing: "border-box",
    fontFamily: "inherit",
    transition: "border-color 0.2s",
  },

  textarea: {
    width: "100%",
    height: "120px",
    padding: "15px",
    borderRadius: "14px",
    border: "1px solid #dbe6e0",
    marginBottom: "15px",
    outline: "none",
    resize: "none",
    fontSize: "14px",
    background: "rgba(255,255,255,0.9)",
    boxSizing: "border-box",
    fontFamily: "inherit",
  },

  button: {
    width: "100%",
    padding: "16px",
    borderRadius: "14px",
    border: "none",
    background: "linear-gradient(135deg,#8dddc7,#9fd6ff)",
    color: "white",
    fontWeight: "600",
    cursor: "pointer",
    fontSize: "16px",
    boxShadow: "0 10px 25px rgba(141,221,199,0.35)",
    transition: "transform 0.2s ease",
  },

  // Bottom Section: Services Display Architecture
  servicesSection: {
    marginTop: "40px",
    paddingBottom: "60px",
  },

  servicesHeaderContainer: {
    marginBottom: "35px",
  },

  listTitle: {
    margin: "0 0 12px 0",
    color: "#24343a",
    fontSize: "32px",
    fontWeight: "700",
  },

  headingDivider: {
    width: "60px",
    height: "4px",
    background: "#8dddc7",
    borderRadius: "2px",
  },

  servicesGrid: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },

  card: {
    background: "rgba(255,255,255,0.75)",
    backdropFilter: "blur(14px)",
    borderRadius: "24px",
    padding: "30px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "stretch",
    gap: "30px",
    boxShadow: "0 12px 30px rgba(0,0,0,0.04)",
    border: "1px solid rgba(255,255,255,0.4)",
  },

  cardLeftContent: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
  },

  avatar: {
    width: "55px",
    height: "55px",
    borderRadius: "50%",
    background: "linear-gradient(135deg,#8dddc7,#9fd6ff)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "26px",
    marginBottom: "18px",
  },

  cardTitle: {
    color: "#24343a",
    fontSize: "24px",
    fontWeight: "600",
    marginBottom: "6px",
    marginTop: "0px",
  },

  cardSpeciality: {
    color: "#4CAF90",
    fontWeight: "600",
    fontSize: "15px",
    marginBottom: "12px",
  },

  cardDesc: {
    color: "#607176",
    lineHeight: "1.8",
    fontSize: "15px",
    margin: "0 0 16px 0",
    maxWidth: "850px",
  },

  cardName: {
    color: "#89979c",
    fontSize: "14px",
    margin: "auto 0 0 0", // Aligns cleanly to the bottom of the content container
  },

  cardRightContent: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "flex-end",
    minWidth: "150px",
    textAlign: "right",
  },

  price: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#24343a",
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

  success: {
    background: "#e8fff1",
    color: "#1b7f4c",
    padding: "14px",
    borderRadius: "14px",
    marginBottom: "20px",
    fontSize: "14px",
    border: "1px solid #c2f4d3",
  },

  error: {
    background: "#ffeaea",
    color: "#d32f2f",
    padding: "14px",
    borderRadius: "14px",
    marginBottom: "20px",
    fontSize: "14px",
    border: "1px solid #fccece",
  },

  empty: {
    textAlign: "center",
    padding: "50px",
    background: "rgba(255,255,255,0.6)",
    backdropFilter: "blur(10px)",
    borderRadius: "24px",
    color: "#607176",
    fontSize: "16px",
    border: "1px dashed #d0ded7",
  },

  blockPage: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg,#f8fffb,#eef6ff)",
  },

  blockCard: {
    background: "white",
    padding: "50px",
    borderRadius: "30px",
    textAlign: "center",
    boxShadow: "0 15px 35px rgba(0,0,0,0.08)",
  },
};