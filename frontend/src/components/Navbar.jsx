import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { AuthContext } from "../context/AuthContext";
import SmartSearch from "./SmartSearch";

const Navbar = () => {
  const { isLoggedIn, logout, user } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);

  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/auth");
    setIsOpen(false);
  };

  const isProfessional = user?.role === "professional";
  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <nav style={styles.nav}>
      {/* 🌿 LOGO */}
      <Link to="/" style={styles.logo} onClick={() => setIsOpen(false)}>
        <span style={styles.logoIcon}></span>
        🌿HiMind
      </Link>

      {/* 🍔 ANIMATED HAMBURGER BUTTON */}
      <button 
        style={styles.hamburger} 
        onClick={toggleMenu} 
        aria-label="Toggle navigation"
      >
        <span style={{...styles.bar, ...(isOpen ? styles.bar1Active : {})}}></span>
        <span style={{...styles.bar, ...(isOpen ? styles.bar2Active : {})}}></span>
        <span style={{...styles.bar, ...(isOpen ? styles.bar3Active : {})}}></span>
      </button>

      {/* 📱 MOBILE OVERLAY LIST VIEW */}
      <div className={`nav-menu ${isOpen ? "open" : ""}`} style={styles.menuContainer}>
        
        {/* 🔍 SMART SEARCH */}
        <div style={styles.searchWrapper} className="nav-search-section">
          <SmartSearch closeMenu={() => setIsOpen(false)} />
        </div>

        {/* 📋 NAVIGATION LIST ITEMS */}
        <ul style={styles.linksList} className="nav-links-list">
          <li style={styles.listItem}>
            <Link style={styles.link} to="/" onClick={() => setIsOpen(false)}>Home</Link>
          </li>
          <li style={styles.listItem}>
            <Link style={styles.link} to="/about" onClick={() => setIsOpen(false)}>About</Link>
          </li>
          <li style={styles.listItem}>
            <Link style={styles.link} to="/categories" onClick={() => setIsOpen(false)}>Blogs</Link>
          </li>
          <li style={styles.listItem}>
            <Link style={styles.link} to="/professionals" onClick={() => setIsOpen(false)}>Professionals</Link>
          </li>
          <li style={styles.listItem}>
            <Link style={styles.link} to="/test" onClick={() => setIsOpen(false)}>Tests</Link>
          </li>

          {/* Conditional Services Link */}
          {isProfessional && (
            <li style={styles.listItem}>
              <Link style={styles.link} to="/services" onClick={() => setIsOpen(false)}>
                Services
              </Link>
            </li>
          )}
        </ul>

        {/* 🔐 AUTH ACTION BUTTONS */}
        <div style={styles.authGroup} className="nav-auth-group">
          {!isLoggedIn && (
            <>
              <Link to="/auth" style={styles.loginBtn} onClick={() => setIsOpen(false)}>
                👤 Login
              </Link>
              <Link to="/professional-login" style={styles.profLoginBtn} onClick={() => setIsOpen(false)}>
                👩‍⚕️ Professional
              </Link>
            </>
          )}

          {isLoggedIn && (
            <>
              <Link
                to={isProfessional ? "/services" : "/dashboard"}
                style={styles.accountBtn}
                onClick={() => setIsOpen(false)}
              >
                {isProfessional ? "👩‍⚕️ " : "😎 "}
                {user?.name || "My Account"}
              </Link>
              <button onClick={handleLogout} style={styles.logoutBtn}>
                Logout
              </button>
            </>
          )}
        </div>

      </div>
    </nav>
  );
};

export default Navbar;

/* 🎨 STYLES */
const styles = {
  nav: {
    position: "sticky",
    top: 0,
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 40px",
    background: "rgba(255,255,255,0.8)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    borderBottom: "1px solid rgba(0,0,0,0.06)",
    boxShadow: "0 4px 20px rgba(0,0,0,0.02)",
    fontFamily: "Poppins, sans-serif",
  },

  logo: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    textDecoration: "none",
    fontSize: "26px",
    fontWeight: "700",
    color: "#223438",
    letterSpacing: "-0.5px",
    zIndex: 1001,
  },

  logoIcon: { fontSize: "30px" },

  menuContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flex: 1,
    marginLeft: "40px",
    gap: "40px", /* 👈 Added a container-level gap fallback */
    transition: "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease",
  },

  hamburger: {
    display: "none",
    flexDirection: "column",
    justifyContent: "space-between",
    width: "24px",
    height: "18px",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    padding: 0,
    zIndex: 1001,
  },

  bar: {
    width: "100%",
    height: "2.5px",
    backgroundColor: "#223438",
    borderRadius: "4px",
    transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
  },

  bar1Active: { transform: "translateY(8px) rotate(45deg)" },
  bar2Active: { opacity: 0, transform: "translateX(-10px)" },
  bar3Active: { transform: "translateY(-8px) rotate(-45deg)" },

  linksList: {
    display: "flex",
    alignItems: "center",
    gap: "24px",
    listStyle: "none",
    margin: 0,
    padding: 0,
    marginRight: "20px", /* 👈 Added clean right margin to push the login layout explicitly */
  },

  listItem: {
    margin: 0,
    padding: 0,
  },

  link: {
    textDecoration: "none",
    color: "#2e3a3f",
    fontWeight: "500",
    fontSize: "15px",
    transition: "color 0.2s ease",
    display: "block",
  },

  searchWrapper: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    maxWidth: "400px",
    margin: "0 20px", /* 👈 Reduced slightly from 30px to balanced layout */
  },

  authGroup: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  loginBtn: {
    textDecoration: "none",
    padding: "10px 22px",
    borderRadius: "999px",
    background: "linear-gradient(135deg,#8fd3c1,#a6d7ff)",
    color: "white",
    fontWeight: "600",
    fontSize: "14px",
    boxShadow: "0 6px 15px rgba(143,211,193,0.3)",
    transition: "all 0.2s ease",
    border: "none",
    whiteSpace: "nowrap",
  },

  accountBtn: {
    textDecoration: "none",
    padding: "10px 20px",
    borderRadius: "999px",
    background: "rgba(143,211,193,0.12)",
    color: "#24514b",
    fontWeight: "600",
    fontSize: "14px",
    border: "1px solid rgba(143,211,193,0.2)",
    transition: "all 0.2s ease",
    whiteSpace: "nowrap",
  },

  logoutBtn: {
    padding: "10px 20px",
    borderRadius: "999px",
    border: "none",
    background: "linear-gradient(135deg,#ff7b7b,#ff9f9f)",
    color: "white",
    fontWeight: "600",
    fontSize: "14px",
    cursor: "pointer",
    boxShadow: "0 6px 15px rgba(255,123,123,0.2)",
    transition: "all 0.2s ease",
  },

  profLoginBtn: {
    textDecoration: "none",
    padding: "10px 22px",
    borderRadius: "999px",
    background: "linear-gradient(135deg,#a6d7ff,#c1f0ff)",
    color: "#1f3b4d",
    fontWeight: "600",
    fontSize: "14px",
    boxShadow: "0 6px 15px rgba(166,215,255,0.3)",
    transition: "all 0.2s ease",
    border: "none",
    whiteSpace: "nowrap",
  },
};

/* 🌟 EXTRA HOVER EFFECTS & MEDIA QUERIES */
const style = document.createElement("style");

style.innerHTML = `
a:hover {
  color: #8fd3c1 !important;
}

button:hover {
  transform: translateY(-1px);
}

@media (max-width: 1024px) {
  button[aria-label="Toggle navigation"] {
    display: flex !important;
  }

  .nav-menu {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: #ffffff;
    flex-direction: column;
    padding: 24px 32px 32px 32px;
    margin-left: 0 !important;
    gap: 24px;
    box-shadow: 0 15px 30px rgba(0,0,0,0.08);
    border-top: 1px solid rgba(0,0,0,0.05);
    
    opacity: 0;
    pointer-events: none;
    transform: translateY(-15px);
  }

  .nav-menu.open {
    opacity: 1;
    pointer-events: auto;
    transform: translateY(0);
  }

  .nav-links-list {
    flex-direction: column !important;
    width: 100% !important;
    gap: 0 !important;
    margin-right: 0 !important; /* 👈 Resetting margin on mobile view */
  }

  .nav-links-list li {
    width: 100%;
    border-bottom: 1px solid #f1f5f6;
  }

  .nav-links-list li a {
    padding: 14px 8px;
    font-size: 16px;
    color: #223438 !important;
    font-weight: 500;
  }

  .nav-search-section {
    width: 100% !important;
    max-width: 100% !important;
    margin: 0 !important;
  }

  .nav-auth-group {
    width: 100% !important;
    flex-direction: row !important; 
    justify-content: space-between;
    gap: 12px !important;
  }

  .nav-auth-group a, 
  .nav-auth-group button {
    flex: 1; 
    text-align: center;
    box-sizing: border-box;
    padding: 12px 10px;
    font-size: 13px; 
  }
}

@media (max-width: 480px) {
  nav { padding: 16px 20px !important; }
  .nav-menu { padding: 20px 20px 24px 20px !important; }
}
`;

document.head.appendChild(style);