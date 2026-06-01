import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC83SeWrnJyIKPGEDiyZxhiev1CgdM8fsI",
authDomain: "designhive-7b289.firebaseapp.com",
  projectId: "designhive-7b289",
  storageBucket: "designhive-7b289.firebasestorage.app",
  messagingSenderId: "280699161179",
  appId: "1:280699161179:web:27c5a869e9cb6d6ba38d7e",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
auth.useDeviceLanguage();  // ← add this line
export const googleProvider = new GoogleAuthProvider();
export const storage = getStorage(app);
export const db = getFirestore(app);

export default app;