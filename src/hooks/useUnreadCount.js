import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

export function useUnreadCount() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!user) { setCount(0); return; }

    const q = query(
      collection(db, "conversations"),
      where("participants", "array-contains", user.uid),
      where(`unreadBy.${user.uid}`, "==", true)
    );

    const unsub = onSnapshot(q, (snap) => {
      setCount(snap.size);
    }, () => setCount(0));

    return unsub;
  }, [user]);

  return count;
}