const stats = [
  { num: "12K+", label: "Creative Designers" },
  { num: "48K+", label: "Projects Completed" },
  { num: "98%", label: "Client Satisfaction" },
  { num: "150+", label: "Service Categories" },
];

export default function TrustBar() {
  return (
    <div style={styles.bar} className="trust-bar">
      {stats.map(({ num, label }, i) => (
        <div key={label} style={{
          ...styles.item,
          borderRight: i < stats.length - 1 ? "1px solid rgba(255,255,255,0.08)" : "none"
        }}>
          <div style={styles.num}>{num}</div>
          <div style={styles.label}>{label}</div>
        </div>
      ))}
    </div>
  );
}

const styles = {
  bar: {
    display: "flex",
    padding: "0 60px 60px",
    borderTop: "1px solid rgba(255,255,255,0.08)",
    flexWrap: "wrap",
  },
  item: {
    flex: "1 1 120px",
    padding: "28px 32px",
    minWidth: "120px",
  },
  num: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "clamp(22px, 3vw, 36px)",
    fontWeight: 800,
    color: "#fff",
    letterSpacing: "-0.02em",
    marginBottom: "4px",
  },
  label: {
    fontSize: "12px",
    color: "#a0b4d0",
    fontFamily: "'DM Sans', sans-serif",
  },
};