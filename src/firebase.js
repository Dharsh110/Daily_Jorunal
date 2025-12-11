// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";

// Read Firebase config from Vite env variables (VITE_*).
let firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Dev-only safety net: if env is missing during local dev, fall back to your project config
if ((!firebaseConfig?.apiKey || !firebaseConfig?.projectId) && import.meta.env.DEV) {
  console.warn(
    "VITE_FIREBASE_* not set. Using dev fallback config for daily-journal-3155d. Add .env.local to override."
  );
  firebaseConfig = {
    apiKey: "AIzaSyAcq2p5DeuL-mXy1D7D9Vi-S0EAuqLBkRs",
    authDomain: "daily-journal-3155d.firebaseapp.com",
    projectId: "daily-journal-3155d",
    storageBucket: "daily-journal-3155d.appspot.com",
    messagingSenderId: "318830711479",
    appId: "1:318830711479:web:09276076888755e5fa3332",
    measurementId: "G-3279XLZJS0",
  };
}

// In production, surface a clear error if config is missing
if (!firebaseConfig?.apiKey || !firebaseConfig?.projectId) {
  const msg =
    "Missing Firebase environment variables. Please set VITE_FIREBASE_* in .env.local and rebuild.";
  // eslint-disable-next-line no-console
  console.error(msg);
  // Add a simple overlay so a blank screen isn't confusing
  if (typeof document !== "undefined") {
    const el = document.createElement("div");
    el.style.cssText =
      "position:fixed;inset:0;background:#111;color:#fff;display:flex;align-items:center;justify-content:center;font:16px/1.4 system-ui,Segoe UI,Arial;padding:24px;text-align:center;z-index:99999;";
    el.textContent = msg;
    document.body.appendChild(el);
  }
  throw new Error(msg);
}

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);
export const rtdb = getDatabase(
  app,
  import.meta.env.VITE_FIREBASE_RTDB_URL ||
    (import.meta.env.DEV
      ? "https://daily-journal-3155d-default-rtdb.asia-southeast1.firebasedatabase.app/"
      : undefined)
);

// Analytics is optional and only available in browser environments.
try {
  if (typeof window !== "undefined" && import.meta.env.VITE_ENABLE_ANALYTICS === "true") {
    // Will throw in non-browser environments, so wrap in try/catch
    getAnalytics(app);
  }
} catch (e) {
  // ignore analytics initialization errors in non-browser contexts
  // console.debug("Analytics not initialized:", e);
}

/**
 * 
 * // Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyBhhDNFFJPsVvtDgwmlbVLaKo50oqrTOUw",
  authDomain: "daily-journal-1e571.firebaseapp.com",
  projectId: "daily-journal-1e571",
  storageBucket: "daily-journal-1e571.firebasestorage.app",
  messagingSenderId: "374170507531",
  appId: "1:374170507531:web:3cf64eb2e0a72fe1486a0e",
  measurementId: "G-NC0K80X8JS"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
 */