export default function Footer() {
  return (
    <footer style={styles.footer}>
      <div style={styles.top}>
        <div>
          <div style={styles.logo}>BlueCraft</div>
          <p style={styles.tagline}>Where design meets opportunity.</p>
        </div>
        <div style={styles.links}>
          {["Services", "Designers", "Pricing", "About", "Contact"].map((item) => (
            <a key={item} href="#" style={styles.link}>{item}</a>
          ))}
        </div>
      </div>
      <div style={styles.bottom}>
        <span>© 2026 BlueCraft. All rights reserved.</span>
      </div>
    </footer>
  );
}

const styles = {
  footer: {
    borderTop: "1px solid rgba(255,255,255,0.08)",
    padding: "48px 60px 32px",
  },
  top: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "40px",
    flexWrap: "wrap",
    gap: "24px",
  },
  logo: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "20px",
    fontWeight: 700,
    color: "#fff",
    marginBottom: "8px",
  },
  tagline: {
    fontSize: "13px",
    color: "#a0b4d0",
    fontFamily: "'DM Sans', sans-serif",
  },
  links: {
    display: "flex",
    gap: "32px",
    flexWrap: "wrap",
    alignItems: "center",
  },
  link: {
    textDecoration: "none",
    color: "#a0b4d0",
    fontSize: "14px",
    fontFamily: "'DM Sans', sans-serif",
    transition: "color 0.2s",
  },
  bottom: {
    borderTop: "1px solid rgba(255,255,255,0.06)",
    paddingTop: "24px",
    fontSize: "12px",
    color: "#4a6080",
    fontFamily: "'DM Sans', sans-serif",
  },
};