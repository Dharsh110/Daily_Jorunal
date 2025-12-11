// src/pages/Register.jsx
import { useState, useEffect } from "react";
import { auth, googleProvider } from "../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { useNavigate, Link } from "react-router-dom";
import { BookOpen } from "lucide-react"; // Icon

export default function Register({ isDarkMode, setIsDarkMode }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  // Persist theme from localStorage on first load
  useEffect(() => {
    const storedTheme = localStorage.getItem("darkMode") === "true";
    setIsDarkMode(storedTheme);
  }, [setIsDarkMode]);

  // ✅ Register user with email/password
  const handleRegister = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      navigate("/dashboard");
    } catch (err) {
      alert(err.message);
    }
  };

  // ✅ Register with Google
  const handleGoogleRegister = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      navigate("/dashboard");
    } catch (err) {
      alert(err.message);
    }
  };

  // 🎨 Theme colors
  const theme = {
    background: isDarkMode
      ? "linear-gradient(135deg, #0f172a, #1e293b)"
      : "linear-gradient(135deg, #e0f2fe, #ffffff)",
    card: isDarkMode ? "#1e293b" : "#ffffff",
    text: isDarkMode ? "#f3f4f6" : "#111827",
    accent: isDarkMode ? "#60A5FA" : "#2563EB",
  };

  return (
    <div
      style={{
        background: theme.background,
        minHeight: "100vh",
        width: "100vw",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        color: theme.text,
        transition: "all 0.4s ease",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* 🌿 App Header */}
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h1
          style={{
            fontSize: "2rem",
            fontWeight: "700",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.5rem",
            color: theme.accent,
          }}
        >
          <BookOpen /> <b>Daily Journal</b>
        </h1>
        <p style={{ fontSize: "0.9rem", opacity: 0.8 }}>
          Write • Reflect • Grow 🌿
        </p>
      </div>

      {/* ✨ Register Card */}
      <div
        style={{
          backgroundColor: theme.card,
          padding: "2.5rem",
          borderRadius: "1rem",
          boxShadow: isDarkMode
            ? "0 0 20px rgba(255,255,255,0.1)"
            : "0 4px 25px rgba(0,0,0,0.1)",
          width: "100%",
          maxWidth: "420px",
          textAlign: "center",
          transition: "all 0.3s ease",
        }}
      >
        <h2 style={{ marginBottom: "1rem", fontWeight: "600" }}>
          Create Account
        </h2>

        <input
          type="text"
          placeholder="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{
            width: "100%",
            padding: "0.75rem",
            margin: "0.5rem 0",
            borderRadius: "0.5rem",
            border: "1px solid #ccc",
            backgroundColor: isDarkMode ? "#334155" : "#f9fafb",
            color: theme.text,
            fontSize: "15px",
          }}
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: "100%",
            padding: "0.75rem",
            margin: "0.5rem 0",
            borderRadius: "0.5rem",
            border: "1px solid #ccc",
            backgroundColor: isDarkMode ? "#334155" : "#f9fafb",
            color: theme.text,
            fontSize: "15px",
          }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: "100%",
            padding: "0.75rem",
            margin: "0.5rem 0",
            borderRadius: "0.5rem",
            border: "1px solid #ccc",
            backgroundColor: isDarkMode ? "#334155" : "#f9fafb",
            color: theme.text,
            fontSize: "15px",
          }}
        />

        <button
          onClick={handleRegister}
          style={{
            width: "100%",
            padding: "0.75rem",
            marginTop: "1rem",
            backgroundColor: theme.accent,
            color: "white",
            border: "none",
            borderRadius: "0.5rem",
            fontWeight: "600",
            cursor: "pointer",
          }}
        >
          Register
        </button>

        <div style={{ margin: "1rem 0", fontWeight: "500", opacity: 0.6 }}>
          — or —
        </div>

        <button
          onClick={handleGoogleRegister}
          style={{
            width: "100%",
            padding: "0.75rem",
            backgroundColor: isDarkMode ? "#111827" : "#ffffff",
            color: theme.text,
            border: "1px solid #ccc",
            borderRadius: "0.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.5rem",
            cursor: "pointer",
            fontWeight: "500",
            marginTop: "0.75rem",
          }}
        >
          <img
            src="https://developers.google.com/identity/images/g-logo.png"
            alt="Google Logo"
            style={{ width: "20px", height: "20px" }}
          />
          Register with Google
        </button>

        <p style={{ marginTop: "1rem" }}>
          Already have an account?{" "}
          <Link
            to="/"
            style={{
              color: theme.accent,
              textDecoration: "none",
              fontWeight: "600",
            }}
          >
            Login here
          </Link>
        </p>

        {/* 🌙 Dark Mode Toggle */}
        <div style={{ marginTop: "1rem" }}>
          <label>
            <input
              type="checkbox"
              checked={isDarkMode}
              onChange={() => {
                setIsDarkMode(!isDarkMode);
                localStorage.setItem("darkMode", !isDarkMode);
              }}
              style={{ marginRight: "0.5rem" }}
            />
            Dark Mode
          </label>
        </div>
      </div>
    </div>
  );
}
