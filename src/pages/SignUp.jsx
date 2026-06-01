import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signInWithPopup } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, googleProvider, db } from "../firebase";

const s = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(160deg, #0a1628 0%, #0d2050 40%, #0a1a3a 100%)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: "'Segoe UI', sans-serif", padding: "2rem",
  },
  card: {
    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "1.5rem", padding: "2.5rem", width: "100%", maxWidth: "420px",
    backdropFilter: "blur(12px)", boxShadow: "0 25px 60px rgba(0,0,0,0.4)",
    textAlign: "center",
  },
  logo: { fontSize: "1.6rem", fontWeight: 800, color: "#fff", marginBottom: "0.25rem" },
  subtitle: { color: "rgba(255,255,255,0.5)", fontSize: "0.9rem", marginBottom: "2.5rem" },
  googleBtn: {
    width: "100%", padding: "0.9rem", borderRadius: "0.75rem",
    border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.06)",
    color: "#fff", fontWeight: 600, fontSize: "1rem", cursor: "pointer",
    display: "flex", alignItems: "center", justifyContent: "center", gap: "0.75rem",
    transition: "background 0.2s",
  },
  error: {
    background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)",
    color: "#fca5a5", borderRadius: "0.6rem", padding: "0.65rem 0.9rem",
    fontSize: "0.85rem", marginBottom: "1rem",
  },
  footer: { color: "rgba(255,255,255,0.4)", fontSize: "0.85rem", marginTop: "1.5rem" },
  link: { color: "#7c9ff7", textDecoration: "none", fontWeight: 600 },
};

export default function SignUp() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGoogle = async () => {
    setError("");
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await setDoc(doc(db, "users", cred.user.uid), {
        displayName: cred.user.displayName || "Designer",
        photoURL: cred.user.photoURL || "",
        email: cred.user.email,
        bio: "",
        available: false,
        createdAt: serverTimestamp(),
      }, { merge: true });
      navigate("/");
    } catch (err) {
      setError("Sign-up failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.logo}>🐝 Design Hive</div>
        <p style={s.subtitle}>Create your account and start sharing your work.</p>
        {error && <div style={s.error}>{error}</div>}
        <button style={{ ...s.googleBtn, opacity: loading ? 0.6 : 1 }} onClick={handleGoogle} disabled={loading}>
          <GoogleIcon />
          {loading ? "Creating account…" : "Continue with Google"}
        </button>
        <p style={s.footer}>
          Already have an account? <Link to="/login" style={s.link}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48">
      <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 33.1 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.7-8 19.7-20 0-1.3-.1-2.7-.1-4z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 15.1 18.9 12 24 12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.4 35.5 26.8 36 24 36c-5.2 0-9.5-2.9-11.3-7.1l-6.5 5C9.7 39.7 16.3 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.9 2.5-2.6 4.6-4.8 6l6.2 5.2C40.5 35.5 44 30.2 44 24c0-1.3-.1-2.7-.4-4z"/>
    </svg>
  );
}