import { compressImage } from "../utils/compressImage";
import { useState, useRef } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

const ACCEPTED = ["image/png", "image/jpeg", "image/jpg", "image/gif", "image/webp", "image/svg+xml"];
const MAX_MB = 10;

const CATEGORIES = [
  { label: "UI/UX Design", value: "ui-ux" },
  { label: "Brand Identity", value: "branding" },
  { label: "Motion Graphics", value: "motion" },
  { label: "Product Design", value: "product" },
  { label: "Illustration", value: "illustration" },
  { label: "Typography", value: "typography" },
  { label: "Other", value: "other" },
];

export default function DesignUpload() {
  const { user } = useAuth();
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");

  if (!user) return (
    <div style={styles.loginPrompt}>
      <span style={{ fontSize: "2rem" }}>🔒</span>
      <p style={{ color: "rgba(255,255,255,0.6)", margin: "0.5rem 0 0" }}>
        <a href="/login" style={{ color: "#7c9ff7", textDecoration: "none", fontWeight: 600 }}>Sign in</a> to upload your designs
      </p>
    </div>
  );

  const validate = (f) => {
    if (!ACCEPTED.includes(f.type)) return "Only image files are accepted (PNG, JPG, GIF, WEBP, SVG).";
    if (f.size > MAX_MB * 1024 * 1024) return `File must be under ${MAX_MB}MB.`;
    return null;
  };

  const pickFile = (f) => {
    const err = validate(f);
    if (err) { setErrorMsg(err); return; }
    setErrorMsg(""); setFile(f);
    setPreview(URL.createObjectURL(f)); setStatus("idle");
  };

  const onDrop = (e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) pickFile(f); };
  const onFileChange = (e) => { const f = e.target.files[0]; if (f) pickFile(f); };

  const reset = () => {
    setFile(null); setPreview(null); setTitle(""); setDescription("");
    setCategory(""); setStatus("idle"); setErrorMsg("");
    if (inputRef.current) inputRef.current.value = "";
  };

const handleUpload = async () => {
  if (!file || !title.trim() || !category) {
    setErrorMsg("Please select a file, add a title, and choose a category.");
    return;
  }
  setStatus("uploading");
  setErrorMsg("");

  try {
    // Compress image before uploading
   
 
const compressed = await compressImage(file, 1200, 0.75);
const formData = new FormData();
formData.append("file", compressed);
formData.append("upload_preset", "lwzguug0");

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/dzyjtte6o/image/upload`,
      { method: "POST", body: formData }
    );

    const data = await res.json();
    if (!data.secure_url) throw new Error("Upload failed");

    const categoryLabel = CATEGORIES.find(c => c.value === category)?.label || category;

    await addDoc(collection(db, "designs"), {
      title: title.trim(),
      description: description.trim(),
      tags: [category],
      category,
      categoryLabel,
      imageUrl: data.secure_url,
      authorId: user.uid,
      authorName: user.displayName || "Anonymous",
      authorEmail: user.email,
      createdAt: serverTimestamp(),
      likes: 0,
      views: 0,
    });

    setStatus("success");
  } catch (err) {
    console.error(err);
    setErrorMsg("Upload failed. Please try again.");
    setStatus("error");
  }
};

  if (status === "success") return (
    <div style={styles.successCard}>
      <div style={{ fontSize: "3rem" }}>🎉</div>
      <h3 style={{ color: "#fff", margin: "0.5rem 0 0.25rem" }}>Design uploaded!</h3>
      <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.9rem", margin: "0 0 1.25rem" }}>Your work is now live on Design Hive.</p>
      <button style={styles.btnPrimary} onClick={reset}>Upload Another</button>
    </div>
  );

  return (
    <div style={styles.wrapper}>
      <h2 style={styles.heading}>Share Your Design</h2>
      <p style={styles.sub}>Upload your work and get it in front of the community.</p>

      {!file ? (
        <div
          style={{ ...styles.dropZone, ...(dragging ? styles.dropZoneActive : {}) }}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
        >
          <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>🖼️</div>
          <p style={{ color: "rgba(255,255,255,0.7)", margin: 0 }}>
            Drag & drop an image here, or <span style={{ color: "#7c9ff7", fontWeight: 600 }}>browse</span>
          </p>
          <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.8rem", margin: "0.35rem 0 0" }}>PNG, JPG, GIF, WEBP, SVG — up to {MAX_MB}MB</p>
          <input ref={inputRef} type="file" accept={ACCEPTED.join(",")} onChange={onFileChange} style={{ display: "none" }} />
        </div>
      ) : (
        <div style={styles.previewWrapper}>
          <img src={preview} alt="Preview" style={styles.previewImg} />
          <button style={styles.removeBtn} onClick={reset} title="Remove">✕</button>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem", margin: "0.5rem 0 0" }}>
            {file.name} · {(file.size / 1024 / 1024).toFixed(2)} MB
          </p>
        </div>
      )}

      {errorMsg && <div style={styles.error}>{errorMsg}</div>}

      <div style={styles.fields}>
        <label style={styles.label}>Title *</label>
        <input style={styles.input} placeholder="e.g. Brand Identity for Luna Coffee" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} />

        <label style={styles.label}>Category *</label>
        <select style={styles.select} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="" disabled>Select a category…</option>
          {CATEGORIES.map(c => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>

        <label style={styles.label}>Description</label>
        <textarea style={{ ...styles.input, minHeight: "80px", resize: "vertical" }} placeholder="Tell the community about this design…" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} />
      </div>

      {status === "uploading" && (
        <div style={styles.progressTrack}>
          <div style={{ ...styles.progressBar, width: "100%" }} />
          <span style={styles.progressLabel}>Uploading…</span>
        </div>
      )}

      <button style={{ ...styles.btnPrimary, opacity: status === "uploading" ? 0.6 : 1 }} onClick={handleUpload} disabled={status === "uploading"}>
        {status === "uploading" ? "Uploading…" : "Publish Design"}
      </button>
    </div>
  );
}

const styles = {
  wrapper: { maxWidth: "600px", margin: "0 auto", padding: "2.5rem 1.5rem" },
  heading: { fontSize: "1.8rem", fontWeight: 800, color: "#fff", margin: "0 0 0.35rem", letterSpacing: "-0.5px" },
  sub: { color: "rgba(255,255,255,0.5)", marginBottom: "1.5rem", fontSize: "0.95rem" },
  dropZone: { border: "2px dashed rgba(255,255,255,0.15)", borderRadius: "1.25rem", padding: "3rem 2rem", textAlign: "center", cursor: "pointer", background: "rgba(255,255,255,0.02)" },
  dropZoneActive: { borderColor: "#7c9ff7", background: "rgba(124,159,247,0.06)" },
  previewWrapper: { position: "relative", display: "inline-block", width: "100%", textAlign: "center" },
  previewImg: { maxWidth: "100%", maxHeight: "260px", borderRadius: "0.9rem", objectFit: "cover", border: "1px solid rgba(255,255,255,0.1)" },
  removeBtn: { position: "absolute", top: "8px", right: "8px", background: "rgba(0,0,0,0.6)", color: "#fff", border: "none", borderRadius: "50%", width: "28px", height: "28px", cursor: "pointer", fontSize: "0.8rem", lineHeight: "28px" },
  fields: { marginTop: "1.25rem" },
  label: { display: "block", color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", fontWeight: 600, marginBottom: "0.35rem", marginTop: "0.9rem" },
  input: { width: "100%", padding: "0.72rem 1rem", borderRadius: "0.75rem", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", fontSize: "0.92rem", outline: "none", boxSizing: "border-box", fontFamily: "inherit" },
  select: { width: "100%", padding: "0.72rem 1rem", borderRadius: "0.75rem", border: "1px solid rgba(255,255,255,0.1)", background: "#0d1f42", color: "#fff", fontSize: "0.92rem", outline: "none", boxSizing: "border-box", fontFamily: "inherit", cursor: "pointer" },
  error: { background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)", color: "#fca5a5", borderRadius: "0.6rem", padding: "0.6rem 0.85rem", fontSize: "0.85rem", marginTop: "0.75rem" },
  progressTrack: { position: "relative", background: "rgba(255,255,255,0.08)", borderRadius: "9999px", height: "8px", marginTop: "1.25rem", overflow: "hidden" },
  progressBar: { height: "100%", background: "linear-gradient(90deg, #4f8ef7, #7c3aed)", borderRadius: "9999px", transition: "width 0.3s ease" },
  progressLabel: { position: "absolute", right: 0, top: "-1.4rem", color: "rgba(255,255,255,0.5)", fontSize: "0.75rem" },
  btnPrimary: { marginTop: "1.5rem", width: "100%", padding: "0.9rem", borderRadius: "0.75rem", border: "none", background: "linear-gradient(135deg, #4f8ef7, #7c3aed)", color: "#fff", fontWeight: 700, fontSize: "1rem", cursor: "pointer" },
  loginPrompt: { textAlign: "center", padding: "3rem 1rem" },
  successCard: { textAlign: "center", padding: "3rem 1.5rem", background: "rgba(255,255,255,0.03)", borderRadius: "1.25rem", border: "1px solid rgba(255,255,255,0.08)", maxWidth: "420px", margin: "2rem auto" },
};