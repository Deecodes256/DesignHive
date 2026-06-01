const features = [
  { icon: "🎯", title: "Find Top Talent", desc: "Browse thousands of vetted designers across every creative discipline." },
  { icon: "⚡", title: "Fast Delivery", desc: "Get your projects delivered on time with our milestone-based system." },
  { icon: "🔒", title: "Secure Payments", desc: "Funds are held safely until you approve the delivered work." },
  { icon: "⭐", title: "Verified Reviews", desc: "Real reviews from real clients to help you choose the right designer." },
  { icon: "💬", title: "Direct Messaging", desc: "Communicate directly with designers throughout your project." },
  { icon: "📊", title: "Analytics Dashboard", desc: "Track your projects, spending, and designer performance in real time." },
];

export default function Features() {
  return (
    <section style={styles.section} className="features-section">
      <div style={styles.header}>
        <p style={styles.tagline}>WHY BLUECRAFT</p>
        <h2 style={styles.title}>
          Everything you need to hire <span style={styles.accent}>great design</span>
        </h2>
      </div>
      <div style={styles.grid} className="features-grid">
        {features.map(({ icon, title, desc }) => (
          <div key={title} style={styles.card}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "rgba(26,107,255,0.4)";
              e.currentTarget.style.background = "rgba(16,64,160,0.2)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)";
              e.currentTarget.style.background = "rgba(255,255,255,0.03)";
            }}
          >
            <div style={styles.icon}>{icon}</div>
            <h3 style={styles.cardTitle}>{title}</h3>
            <p style={styles.cardDesc}>{desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const styles = {
  section: {
    padding: "70px 60px",
    borderTop: "1px solid rgba(255,255,255,0.06)",
  },
  header: {
    textAlign: "center",
    marginBottom: "48px",
  },
  tagline: {
    fontSize: "11px",
    letterSpacing: "0.15em",
    color: "#4d9fff",
    fontFamily: "'DM Sans', sans-serif",
    fontWeight: 500,
    marginBottom: "12px",
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "clamp(22px, 3.5vw, 38px)",
    fontWeight: 700,
    color: "#fff",
    letterSpacing: "-0.02em",
    lineHeight: 1.2,
  },
  accent: { color: "#4d9fff" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "16px",
  },
  card: {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "14px",
    padding: "28px 24px",
    transition: "all 0.25s",
  },
  icon: { fontSize: "24px", marginBottom: "14px" },
  cardTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "15px",
    fontWeight: 600,
    color: "#fff",
    marginBottom: "8px",
  },
  cardDesc: {
    fontSize: "13px",
    color: "#a0b4d0",
    lineHeight: 1.6,
    fontFamily: "'DM Sans', sans-serif",
  },
};