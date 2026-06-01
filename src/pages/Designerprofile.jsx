import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  doc, getDoc, collection, query, where,
  getDocs, updateDoc, addDoc, serverTimestamp, deleteDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

function Avatar({ name, photoURL, size = 80 }) {
  const initials = (name || "?").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return photoURL ? (
    <img src={photoURL} alt={name} style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", border: "3px solid rgba(255,255,255,0.15)" }} />
  ) : (
    <div style={{ width: size, height: size, borderRadius: "50%", background: "linear-gradient(135deg,#4f8ef7,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.35, fontWeight: 800, color: "#fff", border: "3px solid rgba(255,255,255,0.15)", flexShrink: 0 }}>
      {initials}
    </div>
  );
}

function HireModal({ designer, onClose }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ projectType: "", budget: "", timeline: "", details: "" });
  const [status, setStatus] = useState("idle");
  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async () => {
    if (!form.projectType || !form.details) return;
    setStatus("sending");
    try {
      const convRef = await addDoc(collection(db, "conversations"), {
        participants: [user.uid, designer.uid],
        participantNames: {
          [user.uid]: user.displayName || "Client",
          [designer.uid]: designer.displayName || "Designer",
        },
        participantPhotos: {
          [user.uid]: user.photoURL || "",
          [designer.uid]: designer.photoURL || "",
        },
        lastMessage: `Hire request: ${form.projectType}`,
        lastMessageAt: serverTimestamp(),
        unreadBy: { [designer.uid]: true },
        createdAt: serverTimestamp(),
      });
      await addDoc(collection(db, "conversations", convRef.id, "messages"), {
        senderId: user.uid,
        senderName: user.displayName || "Client",
        type: "hire_request",
        projectType: form.projectType,
        budget: form.budget,
        timeline: form.timeline,
        details: form.details,
        text: `📋 Hire Request\n\nProject: ${form.projectType}\nBudget: ${form.budget || "Not specified"}\nTimeline: ${form.timeline || "Flexible"}\n\n${form.details}`,
        createdAt: serverTimestamp(),
      });
      setStatus("sent");
    } catch (e) {
      console.error(e);
      setStatus("error");
    }
  };

  return (
    <div style={ms.overlay} onClick={onClose}>
      <div style={ms.modal} onClick={(e) => e.stopPropagation()}>
        <div style={ms.header}>
          <div>
            <h2 style={ms.title}>Send Hire Request</h2>
            <p style={ms.sub}>to {designer.displayName}</p>
          </div>
          <button style={ms.closeBtn} onClick={onClose}>✕</button>
        </div>
        {status === "sent" ? (
          <div style={ms.success}>
            <div style={{ fontSize: "2.5rem" }}>✅</div>
            <p style={{ color: "#fff", fontWeight: 700, margin: "0.5rem 0 0.25rem" }}>Request sent!</p>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.88rem" }}>
              {designer.displayName} will receive your message in their inbox.
            </p>
            <button style={ms.btnPrimary} onClick={onClose}>Done</button>
          </div>
        ) : (
          <>
            <div style={ms.field}>
              <label style={ms.label}>Project Type *</label>
              <input style={ms.input} name="projectType" placeholder="e.g. Brand identity, UI/UX, Illustration" value={form.projectType} onChange={handle} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div style={ms.field}>
                <label style={ms.label}>Budget</label>
                <input style={ms.input} name="budget" placeholder="e.g. $500–$1000" value={form.budget} onChange={handle} />
              </div>
              <div style={ms.field}>
                <label style={ms.label}>Timeline</label>
                <input style={ms.input} name="timeline" placeholder="e.g. 2 weeks" value={form.timeline} onChange={handle} />
              </div>
            </div>
            <div style={ms.field}>
              <label style={ms.label}>Project Details *</label>
              <textarea style={{ ...ms.input, minHeight: "100px", resize: "vertical" }} name="details" placeholder="Describe your project…" value={form.details} onChange={handle} />
            </div>
            {status === "error" && <p style={{ color: "#fca5a5", fontSize: "0.85rem" }}>Something went wrong. Please try again.</p>}
            <button
              style={{ ...ms.btnPrimary, opacity: status === "sending" || !form.projectType || !form.details ? 0.6 : 1, marginTop: "0.5rem" }}
              onClick={submit}
              disabled={status === "sending" || !form.projectType || !form.details}
            >
              {status === "sending" ? "Sending…" : "Send Request"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function DesignCard({ design, isOwner, onDelete }) {
  const [deleting, setDeleting] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("Delete this design? This cannot be undone.")) return;
    setDeleting(true);
    try {
      await deleteDoc(doc(db, "designs", design.id));
      onDelete(design.id);
    } catch (e) {
      console.error(e);
      alert("Failed to delete. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      style={{ ...ps.card, ...(hovered ? { boxShadow: "0 8px 24px rgba(0,0,0,0.4)" } : {}) }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{ position: "relative" }}>
        <img src={design.imageUrl} alt={design.title} style={ps.cardImg} loading="lazy" />
        {isOwner && (
          <button
            style={{
              position: "absolute", top: 8, right: 8,
              background: "rgba(239,68,68,0.85)", border: "none",
              color: "#fff", borderRadius: "6px",
              padding: "4px 8px", fontSize: "0.75rem",
              cursor: "pointer", fontWeight: 600,
              opacity: hovered ? 1 : 0,
              transition: "opacity 0.2s",
            }}
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? "…" : "🗑 Delete"}
          </button>
        )}
      </div>
      <div style={ps.cardInfo}>
        <span style={ps.cardTitle}>{design.title}</span>
        {design.categoryLabel && (
          <span style={ps.tag}>{design.categoryLabel}</span>
        )}
      </div>
    </div>
  );
}

export default function DesignerProfile() {
  const { uid } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const isOwner = user?.uid === uid;

  const [designer, setDesigner] = useState(null);
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showHire, setShowHire] = useState(false);
  const [togglingAvail, setTogglingAvail] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const userDoc = await getDoc(doc(db, "users", uid));
        const userData = userDoc.exists()
          ? { uid, ...userDoc.data() }
          : { uid, displayName: "Designer", photoURL: "", bio: "", available: false };
        setDesigner(userData);
        const q = query(collection(db, "designs"), where("authorId", "==", uid));
        const snap = await getDocs(q);
        setDesigns(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [uid]);

  const toggleAvailability = async () => {
    if (!isOwner || togglingAvail) return;
    setTogglingAvail(true);
    const next = !designer.available;
    try {
      await updateDoc(doc(db, "users", uid), { available: next });
      setDesigner((d) => ({ ...d, available: next }));
    } catch (e) {
      console.error(e);
    } finally {
      setTogglingAvail(false);
    }
  };

  if (loading) return (
    <div style={{ ...ps.page, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={ps.spinner} />
    </div>
  );

  if (!designer) return (
    <div style={{ ...ps.page, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <p style={{ color: "rgba(255,255,255,0.4)" }}>Designer not found.</p>
    </div>
  );

  return (
    <div style={ps.page}>
      {showHire && <HireModal designer={designer} onClose={() => setShowHire(false)} />}
      <button style={ps.backBtn} onClick={() => navigate(-1)}>← Back</button>
      <div style={ps.banner}>
        <div style={ps.bannerInner}>
          <Avatar name={designer.displayName} photoURL={designer.photoURL} size={96} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
              <h1 style={ps.name}>{designer.displayName || "Designer"}</h1>
              <span style={{ ...ps.badge, background: designer.available ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.07)", color: designer.available ? "#4ade80" : "rgba(255,255,255,0.35)", border: `1px solid ${designer.available ? "rgba(34,197,94,0.3)" : "rgba(255,255,255,0.1)"}` }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: designer.available ? "#4ade80" : "rgba(255,255,255,0.25)", display: "inline-block", marginRight: 6 }} />
                {designer.available ? "Available for hire" : "Not available"}
              </span>
            </div>
            {designer.bio && <p style={ps.bio}>{designer.bio}</p>}
            <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem", flexWrap: "wrap", alignItems: "center" }}>
              {isOwner && (
                <button
                  style={{ ...ps.toggleBtn, background: designer.available ? "rgba(239,68,68,0.12)" : "rgba(34,197,94,0.12)", color: designer.available ? "#fca5a5" : "#4ade80", borderColor: designer.available ? "rgba(239,68,68,0.25)" : "rgba(34,197,94,0.25)" }}
                  onClick={toggleAvailability}
                  disabled={togglingAvail}
                >
                  {togglingAvail ? "Saving…" : designer.available ? "Set as Busy" : "Set as Available"}
                </button>
              )}
              {!isOwner && user && designer.available && (
                <button style={ps.hireBtn} onClick={() => setShowHire(true)}>
                  💼 Hire {designer.displayName?.split(" ")[0] || "Designer"}
                </button>
              )}
              {!isOwner && user && (
                <button style={ps.msgBtn} onClick={() => navigate(`/messages?with=${uid}`)}>
                  💬 Message
                </button>
              )}
              {!user && (
                <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.85rem" }}>
                  <a href="/login" style={{ color: "#7c9ff7", textDecoration: "none" }}>Sign in</a> to hire or message this designer
                </p>
              )}
            </div>
          </div>
          <div style={ps.statRow}>
            <div style={ps.stat}>
              <span style={ps.statNum}>{designs.length}</span>
              <span style={ps.statLabel}>designs</span>
            </div>
          </div>
        </div>
      </div>

      <div style={ps.section}>
        <h2 style={ps.sectionTitle}>Work</h2>
        {designs.length === 0 ? (
          <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.9rem" }}>No designs published yet.</p>
        ) : (
          <div style={ps.grid}>
            {designs.map((d) => (
              <DesignCard
                key={d.id}
                design={d}
                isOwner={isOwner}
                onDelete={(id) => setDesigns((prev) => prev.filter((x) => x.id !== id))}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const ps = {
  page: { minHeight: "100vh", background: "linear-gradient(160deg, #0a1628 0%, #0d2050 40%, #0a1a3a 100%)", color: "#fff", fontFamily: "'Segoe UI', sans-serif", paddingBottom: "4rem" },
  spinner: { width: 40, height: 40, border: "3px solid rgba(255,255,255,0.1)", borderTop: "3px solid #7c9ff7", borderRadius: "50%", animation: "spin 0.8s linear infinite" },
  backBtn: { background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: "0.9rem", padding: "1.25rem 1.5rem", display: "block" },
  banner: { borderBottom: "1px solid rgba(255,255,255,0.07)", padding: "0 1.5rem 2rem" },
  bannerInner: { maxWidth: "900px", margin: "0 auto", display: "flex", gap: "1.5rem", alignItems: "flex-start", flexWrap: "wrap" },
  name: { fontSize: "1.7rem", fontWeight: 800, margin: 0, letterSpacing: "-0.5px" },
  bio: { color: "rgba(255,255,255,0.5)", fontSize: "0.92rem", margin: "0.4rem 0 0", maxWidth: "480px", lineHeight: 1.6 },
  badge: { display: "inline-flex", alignItems: "center", borderRadius: "9999px", padding: "0.25rem 0.7rem", fontSize: "0.78rem", fontWeight: 600 },
  toggleBtn: { padding: "0.5rem 1rem", borderRadius: "0.6rem", border: "1px solid", background: "transparent", fontWeight: 600, fontSize: "0.85rem", cursor: "pointer" },
  hireBtn: { padding: "0.6rem 1.4rem", borderRadius: "0.7rem", border: "none", background: "linear-gradient(135deg, #4f8ef7, #7c3aed)", color: "#fff", fontWeight: 700, fontSize: "0.9rem", cursor: "pointer" },
  msgBtn: { padding: "0.6rem 1.2rem", borderRadius: "0.7rem", border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.06)", color: "#fff", fontWeight: 600, fontSize: "0.9rem", cursor: "pointer" },
  statRow: { display: "flex", gap: "1.5rem", marginLeft: "auto" },
  stat: { display: "flex", flexDirection: "column", alignItems: "center" },
  statNum: { fontSize: "1.5rem", fontWeight: 800, color: "#fff" },
  statLabel: { fontSize: "0.75rem", color: "rgba(255,255,255,0.35)", textTransform: "uppercase", letterSpacing: "0.06em" },
  section: { maxWidth: "900px", margin: "2.5rem auto 0", padding: "0 1.5rem" },
  sectionTitle: { fontSize: "1.1rem", fontWeight: 700, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "1.25rem" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "1rem" },
  card: { borderRadius: "0.85rem", overflow: "hidden", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", transition: "box-shadow 0.2s" },
  cardImg: { width: "100%", aspectRatio: "4/3", objectFit: "cover", display: "block" },
  cardInfo: { padding: "0.65rem 0.85rem 0.85rem" },
  cardTitle: { color: "#fff", fontWeight: 600, fontSize: "0.88rem", display: "block", marginBottom: "0.3rem" },
  tag: { background: "rgba(124,159,247,0.1)", color: "#7c9ff7", borderRadius: "9999px", padding: "0.18rem 0.5rem", fontSize: "0.7rem", fontWeight: 600 },
};

const ms = {
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" },
  modal: { background: "linear-gradient(160deg, #0f1f42, #0d1a38)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "1.25rem", padding: "2rem", width: "100%", maxWidth: "500px", boxShadow: "0 30px 80px rgba(0,0,0,0.6)" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" },
  title: { fontSize: "1.3rem", fontWeight: 800, color: "#fff", margin: 0 },
  sub: { color: "rgba(255,255,255,0.4)", fontSize: "0.85rem", margin: "0.2rem 0 0" },
  closeBtn: { background: "none", border: "none", color: "rgba(255,255,255,0.4)", fontSize: "1.1rem", cursor: "pointer", padding: "0.25rem" },
  field: { marginBottom: "0.9rem" },
  label: { display: "block", color: "rgba(255,255,255,0.6)", fontSize: "0.78rem", fontWeight: 600, marginBottom: "0.35rem" },
  input: { width: "100%", padding: "0.7rem 0.9rem", borderRadius: "0.65rem", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", fontSize: "0.9rem", outline: "none", boxSizing: "border-box", fontFamily: "inherit" },
  btnPrimary: { width: "100%", padding: "0.85rem", borderRadius: "0.75rem", border: "none", background: "linear-gradient(135deg, #4f8ef7, #7c3aed)", color: "#fff", fontWeight: 700, fontSize: "0.95rem", cursor: "pointer" },
  success: { textAlign: "center", padding: "1.5rem 0" },
};