import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  collection, query, where, orderBy, onSnapshot,
  addDoc, serverTimestamp, doc, updateDoc, getDoc, limit,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

function Avatar({ name, photoURL, size = 36 }) {
  const initials = (name || "?").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return photoURL ? (
    <img src={photoURL} alt={name} style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
  ) : (
    <div style={{ width: size, height: size, borderRadius: "50%", background: "linear-gradient(135deg,#4f8ef7,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.35, fontWeight: 800, color: "#fff", flexShrink: 0 }}>
      {initials}
    </div>
  );
}

function Bubble({ msg, isMine }) {
  const isHireRequest = msg.type === "hire_request";
  return (
    <div style={{ display: "flex", justifyContent: isMine ? "flex-end" : "flex-start", marginBottom: "0.6rem" }}>
      <div style={{
        maxWidth: "72%",
        background: isMine ? "linear-gradient(135deg,#4f8ef7,#7c3aed)" : isHireRequest ? "rgba(124,159,247,0.1)" : "rgba(255,255,255,0.07)",
        border: isHireRequest ? "1px solid rgba(124,159,247,0.25)" : "none",
        borderRadius: isMine ? "1.1rem 1.1rem 0.2rem 1.1rem" : "1.1rem 1.1rem 1.1rem 0.2rem",
        padding: "0.65rem 0.9rem", color: "#fff", fontSize: "0.9rem",
        lineHeight: 1.55, whiteSpace: "pre-wrap", wordBreak: "break-word",
      }}>
        {isHireRequest && <div style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.5)", marginBottom: "0.35rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>📋 Hire Request</div>}
        {msg.text}
        <div style={{ fontSize: "0.68rem", color: isMine ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.3)", marginTop: "0.3rem", textAlign: "right" }}>
          {msg.createdAt?.toDate ? msg.createdAt.toDate().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
        </div>
      </div>
    </div>
  );
}

function ConvItem({ conv, userId, active, onClick }) {
  const otherId = conv.participants.find((p) => p !== userId);
  const otherName = conv.participantNames?.[otherId] || "Unknown";
  const otherPhoto = conv.participantPhotos?.[otherId] || "";
  const hasUnread = conv.unreadBy?.[userId];
  return (
    <button style={{ ...cst.convItem, background: active ? "rgba(124,159,247,0.12)" : "transparent", borderLeft: active ? "3px solid #7c9ff7" : "3px solid transparent" }} onClick={onClick}>
      <Avatar name={otherName} photoURL={otherPhoto} size={40} />
      <div style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ color: "#fff", fontWeight: hasUnread ? 700 : 500, fontSize: "0.9rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{otherName}</span>
          {hasUnread && <span style={cst.unreadDot} />}
        </div>
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.78rem", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {conv.lastMessage || "…"}
        </p>
      </div>
    </button>
  );
}

export default function Messages() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const withUid = searchParams.get("with");

  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [mobileView, setMobileView] = useState("list");
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "conversations"), where("participants", "array-contains", user.uid), orderBy("lastMessageAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setConversations(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoadingConvs(false);
    });
    return unsub;
  }, [user]);

  useEffect(() => {
    if (!withUid || !user || loadingConvs) return;
    const existing = conversations.find((c) => c.participants.includes(withUid));
    if (existing) { openConversation(existing.id); }
    else { createConversation(withUid); }
  }, [withUid, loadingConvs]);

  const createConversation = async (otherUid) => {
    let otherName = "Designer", otherPhoto = "";
    try {
      const snap = await getDoc(doc(db, "users", otherUid));
      if (snap.exists()) { otherName = snap.data().displayName || otherName; otherPhoto = snap.data().photoURL || ""; }
    } catch (_) {}
    const convRef = await addDoc(collection(db, "conversations"), {
      participants: [user.uid, otherUid],
      participantNames: { [user.uid]: user.displayName || "Me", [otherUid]: otherName },
      participantPhotos: { [user.uid]: user.photoURL || "", [otherUid]: otherPhoto },
      lastMessage: "", lastMessageAt: serverTimestamp(),
      unreadBy: {}, createdAt: serverTimestamp(),
    });
    openConversation(convRef.id);
  };

  const openConversation = (convId) => {
    setActiveConvId(convId);
    setMobileView("chat");
    updateDoc(doc(db, "conversations", convId), { [`unreadBy.${user.uid}`]: false }).catch(() => {});
  };

  useEffect(() => {
    if (!activeConvId) return;
    const q = query(collection(db, "conversations", activeConvId, "messages"), orderBy("createdAt", "asc"), limit(100));
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [activeConvId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    const text = newMsg.trim();
    if (!text || !activeConvId || sending) return;
    setSending(true);
    setNewMsg("");
    try {
      const conv = conversations.find((c) => c.id === activeConvId);
      const otherId = conv?.participants.find((p) => p !== user.uid);
      await addDoc(collection(db, "conversations", activeConvId, "messages"), {
        senderId: user.uid, senderName: user.displayName || "Me",
        text, type: "text", createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, "conversations", activeConvId), {
        lastMessage: text, lastMessageAt: serverTimestamp(),
        ...(otherId ? { [`unreadBy.${otherId}`]: true } : {}),
      });
    } catch (e) { console.error(e); }
    finally { setSending(false); inputRef.current?.focus(); }
  };

  const activeConv = conversations.find((c) => c.id === activeConvId);
  const otherUserId = activeConv?.participants.find((p) => p !== user?.uid);
  const otherName = activeConv?.participantNames?.[otherUserId] || "";

  if (!user) return (
    <div style={{ ...pg.page, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <p style={{ color: "rgba(255,255,255,0.4)" }}>
        <a href="/login" style={{ color: "#7c9ff7", textDecoration: "none" }}>Sign in</a> to view your messages.
      </p>
    </div>
  );

  return (
    <div style={pg.page}>
      <div style={pg.layout}>
        <div style={pg.sidebar}>
          <div style={pg.sidebarHeader}>
            <button style={pg.backBtn} onClick={() => navigate("/")}>← Home</button>
            <h2 style={pg.sidebarTitle}>Messages</h2>
          </div>
          {loadingConvs ? (
            <div style={{ padding: "2rem", textAlign: "center" }}><div style={pg.spinner} /></div>
          ) : conversations.length === 0 ? (
            <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.85rem", padding: "1.5rem 1rem", textAlign: "center" }}>
              No conversations yet.<br />Hire a designer to start chatting.
            </p>
          ) : (
            conversations.map((c) => (
              <ConvItem key={c.id} conv={c} userId={user.uid} active={c.id === activeConvId} onClick={() => openConversation(c.id)} />
            ))
          )}
        </div>
        <div style={pg.chat}>
          {!activeConvId ? (
            <div style={pg.emptyChat}>
              <span style={{ fontSize: "2.5rem" }}>💬</span>
              <p style={{ color: "rgba(255,255,255,0.3)", marginTop: "0.75rem" }}>Select a conversation</p>
            </div>
          ) : (
            <>
              <div style={pg.chatHeader}>
                <Avatar name={otherName} photoURL={activeConv?.participantPhotos?.[otherUserId]} size={36} />
                <div>
                  <div style={{ color: "#fff", fontWeight: 700, fontSize: "0.95rem" }}>{otherName}</div>
                  <button style={{ background: "none", border: "none", color: "#7c9ff7", fontSize: "0.75rem", cursor: "pointer", padding: 0 }} onClick={() => navigate(`/designer/${otherUserId}`)}>
                    View profile →
                  </button>
                </div>
              </div>
              <div style={pg.msgList}>
                {messages.length === 0 && (
                  <p style={{ textAlign: "center", color: "rgba(255,255,255,0.2)", fontSize: "0.85rem", marginTop: "3rem" }}>Start the conversation!</p>
                )}
                {messages.map((m) => <Bubble key={m.id} msg={m} isMine={m.senderId === user.uid} />)}
                <div ref={bottomRef} />
              </div>
              <div style={pg.inputRow}>
                <input
                  ref={inputRef}
                  style={pg.input}
                  placeholder="Type a message…"
                  value={newMsg}
                  onChange={(e) => setNewMsg(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                />
                <button style={{ ...pg.sendBtn, opacity: !newMsg.trim() || sending ? 0.5 : 1 }} onClick={sendMessage} disabled={!newMsg.trim() || sending}>
                  {sending ? "…" : "↑"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const pg = {
  page: { minHeight: "100vh", background: "linear-gradient(160deg, #0a1628 0%, #0d2050 40%, #0a1a3a 100%)", fontFamily: "'Segoe UI', sans-serif", display: "flex", flexDirection: "column" },
  layout: { flex: 1, display: "flex", maxWidth: "1000px", width: "100%", margin: "0 auto", padding: "1.5rem", gap: "1rem", minHeight: "calc(100vh - 3rem)" },
  sidebar: { width: "280px", flexShrink: 0, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.1rem", display: "flex", flexDirection: "column", overflow: "hidden" },
  sidebarHeader: { padding: "1rem 1rem 0.5rem", borderBottom: "1px solid rgba(255,255,255,0.06)" },
  sidebarTitle: { color: "#fff", fontWeight: 800, fontSize: "1.1rem", margin: "0.25rem 0 0.5rem" },
  backBtn: { background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: "0.85rem", padding: 0, marginBottom: "0.25rem" },
  chat: { flex: 1, background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1.1rem", display: "flex", flexDirection: "column", overflow: "hidden" },
  chatHeader: { display: "flex", alignItems: "center", gap: "0.75rem", padding: "1rem 1.25rem", borderBottom: "1px solid rgba(255,255,255,0.07)" },
  msgList: { flex: 1, overflowY: "auto", padding: "1.25rem", display: "flex", flexDirection: "column" },
  inputRow: { display: "flex", gap: "0.6rem", padding: "0.85rem 1.25rem", borderTop: "1px solid rgba(255,255,255,0.07)" },
  input: { flex: 1, padding: "0.7rem 1rem", borderRadius: "0.75rem", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.06)", color: "#fff", fontSize: "0.9rem", outline: "none", fontFamily: "inherit" },
  sendBtn: { width: "42px", height: "42px", borderRadius: "50%", border: "none", background: "linear-gradient(135deg,#4f8ef7,#7c3aed)", color: "#fff", fontSize: "1.1rem", cursor: "pointer", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" },
  emptyChat: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" },
  spinner: { width: 28, height: 28, border: "3px solid rgba(255,255,255,0.1)", borderTop: "3px solid #7c9ff7", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto" },
};

const cst = {
  convItem: { display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.85rem 1rem", cursor: "pointer", border: "none", borderLeft: "3px solid transparent", width: "100%", background: "transparent" },
  unreadDot: { width: 8, height: 8, borderRadius: "50%", background: "#4f8ef7", flexShrink: 0 },
};