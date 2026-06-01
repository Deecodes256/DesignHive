import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { collection, query, orderBy, limit, getDocs, where } from "firebase/firestore";
import { db } from "../firebase";

export default function DesignFeed({ maxItems = 12 }) {
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category");

  useEffect(() => {
    const fetchDesigns = async () => {
      try {
        const q = category
          ? query(collection(db, "designs"), where("tags", "array-contains", category), orderBy("createdAt", "desc"), limit(maxItems))
          : query(collection(db, "designs"), orderBy("createdAt", "desc"), limit(maxItems));
        const snapshot = await getDocs(q);
        setDesigns(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
      } catch (err) {
        console.error(err);
        setError("Couldn't load designs. Please refresh.");
      } finally {
        setLoading(false);
      }
    };
    fetchDesigns();
  }, [maxItems, category]);
// Add this inside the DesignFeed component, after the existing useEffect
useEffect(() => {
  if (category) {
    const feed = document.getElementById("feed");
    if (feed) feed.scrollIntoView({ behavior: "smooth" });
  }
}, [category]);
  if (loading) return (
    <div style={styles.center}>
      <div style={styles.spinner} />
      <p style={{ color: "rgba(255,255,255,0.4)", marginTop: "1rem", fontSize: "0.9rem" }}>Loading designs…</p>
    </div>
  );
  if (error) return <p style={{ textAlign: "center", color: "#fca5a5" }}>{error}</p>;
  if (designs.length === 0) return (
    <div style={styles.center}>
      <span style={{ fontSize: "3rem" }}>🎨</span>
      <p style={{ color: "rgba(255,255,255,0.4)", marginTop: "0.5rem" }}>
        {category ? `No designs found for "${category}".` : "No designs yet. Be the first to upload!"}
      </p>
    </div>
  );

  return (
    <section style={styles.section}>
      <h2 style={styles.heading}>
        {category ? `${category.replace("-", " & ")} Designs` : "Latest from the Hive"}
      </h2>
      <div style={styles.grid}>
        {designs.map((d) => <DesignCard key={d.id} design={d} />)}
      </div>
    </section>
  );
}

function DesignCard({ design }) {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);
  return (
    <div
      style={{ ...styles.card, ...(hovered ? styles.cardHover : {}) }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={styles.imgWrapper}>
        <img src={design.imageUrl} alt={design.title} style={{ ...styles.img, transform: hovered ? "scale(1.04)" : "scale(1)" }} loading="lazy" />
      </div>
      <div style={styles.info}>
        <h3 style={styles.title}>{design.title}</h3>
        {design.description && <p style={styles.desc}>{design.description.slice(0, 80)}{design.description.length > 80 ? "…" : ""}</p>}
        <div style={styles.meta}>
          <button
            style={styles.authorBtn}
            onClick={(e) => { e.stopPropagation(); navigate(`/designer/${design.authorId}`); }}
          >
            ✦ {design.authorName}
          </button>
          {design.tags?.length > 0 && (
            <div style={styles.tags}>
              {design.tags.slice(0, 3).map((t) => <span key={t} style={styles.tag}>{t}</span>)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  section: { padding: "3rem 1.5rem", maxWidth: "1200px", margin: "0 auto" },
  heading: { fontSize: "1.8rem", fontWeight: 800, color: "#fff", marginBottom: "1.75rem", letterSpacing: "-0.5px" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))", gap: "1.25rem" },
  card: { background: "rgba(255,255,255,0.04)", borderRadius: "1rem", border: "1px solid rgba(255,255,255,0.08)", overflow: "hidden", transition: "transform 0.25s, box-shadow 0.25s, border-color 0.25s", cursor: "pointer" },
  cardHover: { transform: "translateY(-4px)", boxShadow: "0 16px 40px rgba(0,0,0,0.4)", borderColor: "rgba(124,159,247,0.3)" },
  imgWrapper: { width: "100%", aspectRatio: "16/10", overflow: "hidden", background: "rgba(255,255,255,0.03)" },
  img: { width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.35s ease" },
  info: { padding: "0.85rem 1rem 1rem" },
  title: { color: "#fff", fontWeight: 700, fontSize: "0.95rem", margin: "0 0 0.25rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  desc: { color: "rgba(255,255,255,0.45)", fontSize: "0.82rem", margin: "0 0 0.6rem", lineHeight: 1.5 },
  meta: { display: "flex", flexDirection: "column", gap: "0.4rem" },
  authorBtn: { background: "none", border: "none", padding: 0, color: "rgba(255,255,255,0.35)", fontSize: "0.78rem", cursor: "pointer", textAlign: "left" },
  tags: { display: "flex", flexWrap: "wrap", gap: "0.3rem" },
  tag: { background: "rgba(124,159,247,0.12)", color: "#7c9ff7", borderRadius: "9999px", padding: "0.2rem 0.55rem", fontSize: "0.72rem", fontWeight: 600 },
  center: { textAlign: "center", padding: "4rem 1rem" },
  spinner: { width: "36px", height: "36px", border: "3px solid rgba(255,255,255,0.1)", borderTop: "3px solid #7c9ff7", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto" },
};