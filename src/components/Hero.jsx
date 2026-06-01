import { useNavigate } from "react-router-dom";

const services = [
  { label: "UI/UX Design", icon: "🎨", tag: "ui-ux" },
  { label: "Brand Identity", icon: "✦", tag: "branding" },
  { label: "Motion Graphics", icon: "▶", tag: "motion" },
  { label: "Product Design", icon: "📦", tag: "product" },
];

export default function Hero() {
  const navigate = useNavigate();

  const handleCardClick = (tag) => {
    navigate(`/?category=${tag}`);
    setTimeout(() => {
      const feed = document.getElementById("feed");
      if (feed) feed.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  return (
  <section style={styles.hero} className="hero-section">
      <div style={styles.glow} />

      <div style={styles.left}>
        <div style={styles.tag}>
          <span style={styles.tagDot} />
          Design Marketplace
        </div>
        <h1 style={styles.heading}>
          Hire Designers Or Sell{" "}
          <span style={styles.headingAccent}>Creative</span> Services Online
        </h1>
        <p style={styles.subtext}>
          A platform where designers upload services and clients hire creative talent.
        </p>
        <div style={styles.buttons}>
          <a href="#feed" style={{ textDecoration: "none" }}>
            <button style={styles.btnPrimary}>Explore Designers</button>
          </a>
          <a href="#upload" style={{ textDecoration: "none" }}>
            <button style={styles.btnOutline}>Upload Service</button>
          </a>
        </div>
      </div>

      <div style={styles.right}>
        {services.map(({ label, icon, tag }) => (
          <div
            key={label}
            style={styles.card}
            onClick={() => handleCardClick(tag)}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-4px)";
              e.currentTarget.style.boxShadow = "0 12px 32px rgba(10,30,80,0.5)";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.18)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
            }}
          >
            <span style={styles.cardIcon}>{icon}</span>
            <span style={styles.cardLabel}>{label}</span>
          </div>
        ))}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .hero-grid {
            grid-template-columns: 1fr !important;
            padding: 60px 24px 40px !important;
            gap: 40px !important;
          }
          .hero-heading {
            font-size: 28px !important;
            font-weight: 700 !important;
          }
          .hero-right {
            grid-template-columns: 1fr 1fr !important;
          }
        }
      `}</style>
    </section>
  );
}

const styles = {
hero: {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  alignItems: "center",
  gap: "60px",
  padding: "80px 60px 60px",
  maxWidth: "1200px",        // ← add this
  margin: "0 auto",          // ← add this
  minHeight: "calc(100vh - 65px)",
  position: "relative",
},
  glow: {
    position: "absolute",
    top: "-100px",
    right: "-100px",
    width: "500px",
    height: "500px",
    background: "radial-gradient(circle, rgba(26,107,255,0.12) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  left: { display: "flex", flexDirection: "column" },
  tag: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    background: "rgba(26,107,255,0.15)",
    border: "1px solid rgba(26,107,255,0.3)",
    borderRadius: "100px",
    padding: "6px 14px",
    fontSize: "12px",
    color: "#7eb8ff",
    fontWeight: 500,
    marginBottom: "24px",
    width: "fit-content",
    fontFamily: "'DM Sans', sans-serif",
  },
  tagDot: {
    width: "6px", height: "6px",
    borderRadius: "50%", background: "#1a6bff",
    display: "inline-block",
  },
  heading: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "clamp(24px, 3vw, 44px)",
    fontWeight: 700,
    lineHeight: 1.1,
    letterSpacing: "-0.02em",
    marginBottom: "16px",
    color: "#fff",
  },
  headingAccent: { color: "#4d9fff" },
  subtext: {
    fontSize: "14px",
    color: "#a0b4d0",
    lineHeight: 1.7,
    maxWidth: "400px",
    marginBottom: "32px",
    fontFamily: "'DM Sans', sans-serif",
  },
  buttons: { display: "flex", gap: "12px", flexWrap: "wrap" },
  btnPrimary: {
    background: "#1a6bff",
    color: "#fff",
    border: "none",
    padding: "12px 24px",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: 600,
    fontFamily: "'DM Sans', sans-serif",
    cursor: "pointer",
  },
  btnOutline: {
    background: "transparent",
    color: "#fff",
    border: "1px solid rgba(255,255,255,0.25)",
    padding: "12px 24px",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: 600,
    fontFamily: "'DM Sans', sans-serif",
    cursor: "pointer",
  },
  right: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "14px",
  },
  card: {
    background: "linear-gradient(135deg, #1040a0 0%, #0d2d7a 100%)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "14px",
    padding: "24px 20px",
    minHeight: "100px",
    display: "flex",
    alignItems: "flex-end",
    position: "relative",
    cursor: "pointer",
    transition: "all 0.25s",
  },
  cardIcon: {
    position: "absolute",
    top: "16px", right: "16px",
    fontSize: "18px", opacity: 0.7,
  },
  cardLabel: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "13px",
    fontWeight: 600,
    color: "#fff",
  },
};