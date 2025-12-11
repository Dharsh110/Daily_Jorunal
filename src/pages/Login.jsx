import { useState } from "react";
import { auth, googleProvider, app } from "../firebase";
import { signInWithEmailAndPassword, signInWithPopup, signInWithRedirect } from "firebase/auth";
import { useNavigate, Link } from "react-router-dom";
import { FaGoogle } from "react-icons/fa";
import { MdMenuBook } from "react-icons/md";

export default function Login({ isDarkMode, setIsDarkMode }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/dashboard");
    } catch (err) {
      alert(err.message);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      navigate("/dashboard");
    } catch (err) {
      console.error("Google sign-in failed:", err);
      const code = err?.code || "";
      if (code === "auth/configuration-not-found") {
        alert(
          "Google sign-in is not enabled for this Firebase project.\n" +
            `Project: ${app?.options?.projectId || "unknown"}\n` +
            "Fix: Firebase Console → Authentication → Sign-in method → Enable Google provider and pick a support email."
        );
        return;
      }
      if (code === "auth/unauthorized-domain") {
        alert(
          "This domain is not authorized for OAuth redirects.\n" +
            "Fix: Firebase Console → Authentication → Settings → Authorized domains → Add localhost and your hosting domain."
        );
        return;
      }
      if (code === "auth/popup-blocked") {
        // Fallback to redirect if popups are blocked
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (e2) {
          console.error(e2);
        }
      }
      alert(err.message || "Google sign-in failed.");
    }
  };

  const themeStyles = {
    background: isDarkMode
      ? "linear-gradient(135deg, #0f172a, #1e293b)"
      : "linear-gradient(135deg, #e0f2fe, #ffffff)",
    color: isDarkMode ? "#f3f4f6" : "#111827",
    minHeight: "100vh",
    width: "100vw",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    transition: "all 0.4s ease",
  };

  const cardStyles = {
    backgroundColor: isDarkMode ? "#1e293b" : "#ffffff",
    padding: "2.5rem",
    borderRadius: "1rem",
    boxShadow: isDarkMode
      ? "0 0 15px rgba(255,255,255,0.1)"
      : "0 4px 25px rgba(0,0,0,0.1)",
    width: "100%",
    maxWidth: "420px",
    textAlign: "center",
    transition: "all 0.3s ease",
  };

  const inputStyles = {
    width: "100%",
    padding: "0.75rem",
    margin: "0.5rem 0",
    borderRadius: "0.5rem",
    border: "1px solid #ccc",
    outline: "none",
    backgroundColor: isDarkMode ? "#334155" : "#f9fafb",
    color: isDarkMode ? "#f9fafb" : "#111827",
  };

  const buttonStyles = {
    width: "100%",
    padding: "0.75rem",
    backgroundColor: "#2563EB",
    color: "white",
    border: "none",
    borderRadius: "0.5rem",
    fontWeight: "600",
    cursor: "pointer",
    marginTop: "1rem",
  };

  const googleButtonStyles = {
    width: "100%",
    padding: "0.75rem",
    backgroundColor: isDarkMode ? "#111827" : "#ffffff",
    color: isDarkMode ? "#f9fafb" : "#111827",
    border: "1px solid #ccc",
    borderRadius: "0.5rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.5rem",
    cursor: "pointer",
    fontWeight: "500",
    marginTop: "0.75rem",
  };

  return (
    <div style={themeStyles}>
      <div style={{ textAlign: "center" }}>
        <div style={{ marginBottom: "2rem" }}>
          <h1
            style={{
              fontSize: "2rem",
              fontWeight: "700",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              color: isDarkMode ? "#60A5FA" : "#2563EB",
            }}
          >
            <MdMenuBook /> <b>Daily Journal</b>
          </h1>
          <p style={{ fontSize: "0.9rem", opacity: 0.8 }}>
            Write • Reflect • Grow 🌿
          </p>
        </div>

        <div style={cardStyles}>
          <h2 style={{ marginBottom: "1rem" }}>Login</h2>

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyles}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyles}
          />

          <button onClick={handleLogin} style={buttonStyles}>
            Login
          </button>

          <div style={{ margin: "1rem 0", fontWeight: "500", opacity: 0.6 }}>
            — or —
          </div>

          <button onClick={handleGoogleLogin} style={googleButtonStyles}>
            <FaGoogle /> Login with Google
          </button>

          <p style={{ marginTop: "1rem" }}>
            New user?{" "}
            <Link
              to="/register"
              style={{
                color: isDarkMode ? "#93C5FD" : "#0069d9",
                textDecoration: "none",
                fontWeight: "600",
              }}
            >
              Register here
            </Link>
          </p>

          {/* Dark Mode Toggle */}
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
    </div>
  );
}
