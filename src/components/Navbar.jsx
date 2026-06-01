
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useUnreadCount } from "../hooks/useUnreadCount";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const unread = useUnreadCount();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <nav style={styles.nav}>
      <div style={{ ...styles.logo, cursor: "pointer" }} onClick={() => navigate("/")}>🐝 Design Hive</div>

        {/* Desktop nav links */}
        <ul style={styles.navLinks}>
          <li><a href="#services" style={styles.link}>Services</a></li>
          <li><a href="#feed" style={styles.link}>Designers</a></li>
          <li><a href="#contact" style={styles.link}>Contact</a></li>
        </ul>

        {/* Desktop actions */}
        <div style={styles.actions}>
          {user && (
            <button onClick={() => navigate("/messages")} style={styles.msgBtn}>
              💬
              {unread > 0 && <span style={styles.badge}>{unread > 9 ? "9+" : unread}</span>}
            </button>
          )}
          {user ? (
            <>
              <button onClick={() => navigate(`/designer/${user.uid}`)} style={styles.profileBtn}>
                {user.displayName?.split(" ")[0] || "Profile"}
              </button>
              <button onClick={() => { logout(); navigate("/"); }} style={styles.signOutBtn}>
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login"><button style={styles.signInBtn}>Sign In</button></Link>
              <Link to="/signup"><button style={styles.signupBtn}>Sign Up</button></Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
      <button data-hamburger style={styles.hamburger} onClick={() => setMenuOpen(!menuOpen)}>
  {menuOpen ? "✕" : "☰"}
</button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={styles.mobileMenu}>
          <a href="#services" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>Services</a>
          <a href="#feed" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>Designers</a>
          <a href="#contact" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>Contact</a>
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", margin: "8px 0" }} />
          {user ? (
            <>
              {user && (
                <button onClick={() => { navigate("/messages"); setMenuOpen(false); }} style={styles.mobileBtn}>
                  💬 Messages {unread > 0 && `(${unread})`}
                </button>
              )}
              <button onClick={() => { navigate(`/designer/${user.uid}`); setMenuOpen(false); }} style={styles.mobileBtn}>
                👤 {user.displayName?.split(" ")[0] || "Profile"}
              </button>
              <button onClick={() => { logout(); navigate("/"); setMenuOpen(false); }} style={{ ...styles.mobileBtn, color: "#fca5a5" }}>
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)}>
                <button style={styles.mobileBtn}>Sign In</button>
              </Link>
              <Link to="/signup" onClick={() => setMenuOpen(false)}>
                <button style={{ ...styles.mobileBtn, background: "#1a6bff", color: "#fff" }}>Sign Up</button>
              </Link>
            </>
          )}
        </div>
      )}

      <style>{`
        @media (min-width: 769px) {
          .mobile-only { display: none !important; }
        }
        @media (max-width: 768px) {
          .desktop-only { display: none !important; }
        }
      `}</style>
    </>
  );
}

const styles = {
  nav: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 24px",
    position: "sticky",
    top: 0,
    zIndex: 100,
    background: "rgba(10, 22, 40, 0.95)",
    backdropFilter: "blur(12px)",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
  },
  logo: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "20px",
    fontWeight: 700,
    color: "#fff",
    letterSpacing: "-0.02em",
    cursor: "pointer",
    flexShrink: 0,
  },
  navLinks: {
    display: "flex",
    gap: "32px",
    listStyle: "none",
    margin: 0,
    padding: 0,
    ["@media (max-width: 768px)"]: { display: "none" },
  },
  link: {
    textDecoration: "none",
    color: "#a0b4d0",
    fontSize: "14px",
    fontWeight: 500,
    fontFamily: "'DM Sans', sans-serif",
  },
  actions: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  msgBtn: {
    position: "relative",
    background: "rgba(255,255,255,0.07)",
    border: "1px solid rgba(255,255,255,0.1)",
    color: "#fff",
    borderRadius: "8px",
    width: "38px",
    height: "38px",
    fontSize: "1rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  badge: {
    position: "absolute",
    top: -5, right: -5,
    background: "#ef4444",
    color: "#fff",
    borderRadius: "9999px",
    fontSize: "0.6rem",
    fontWeight: 800,
    minWidth: 16, height: 16,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "0 3px",
  },
  profileBtn: {
    background: "rgba(255,255,255,0.07)",
    color: "#fff",
    border: "1px solid rgba(255,255,255,0.1)",
    padding: "8px 14px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: 600,
    fontFamily: "'DM Sans', sans-serif",
    cursor: "pointer",
  },
  signInBtn: {
    background: "transparent",
    color: "#a0b4d0",
    border: "1px solid rgba(255,255,255,0.15)",
    padding: "8px 16px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: 600,
    fontFamily: "'DM Sans', sans-serif",
    cursor: "pointer",
  },
  signupBtn: {
    background: "#1a6bff",
    color: "#fff",
    border: "none",
    padding: "8px 18px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: 600,
    fontFamily: "'DM Sans', sans-serif",
    cursor: "pointer",
  },
  signOutBtn: {
    background: "rgba(255,255,255,0.07)",
    color: "#a0b4d0",
    border: "1px solid rgba(255,255,255,0.1)",
    padding: "8px 14px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: 600,
    fontFamily: "'DM Sans', sans-serif",
    cursor: "pointer",
  },
  hamburger: {
    display: "none",
    background: "none",
    border: "none",
    color: "#fff",
    fontSize: "1.4rem",
    cursor: "pointer",
    padding: "4px",
  },
  mobileMenu: {
    position: "fixed",
    top: "57px",
    left: 0, right: 0,
    background: "rgba(10, 22, 40, 0.98)",
    backdropFilter: "blur(12px)",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
    padding: "16px 24px 24px",
    zIndex: 99,
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  mobileLink: {
    textDecoration: "none",
    color: "#a0b4d0",
    fontSize: "15px",
    fontWeight: 500,
    fontFamily: "'DM Sans', sans-serif",
    padding: "10px 0",
    display: "block",
  },
  mobileBtn: {
    background: "rgba(255,255,255,0.06)",
    color: "#fff",
    border: "1px solid rgba(255,255,255,0.1)",
    padding: "10px 16px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 600,
    fontFamily: "'DM Sans', sans-serif",
    cursor: "pointer",
    textAlign: "left",
    width: "100%",
    marginTop: "4px",
  },
};
