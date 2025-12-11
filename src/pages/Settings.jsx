// src/pages/Settings.jsx
import React, { useState, useEffect } from "react";
import Sidebar from "../Sidebar";
import { FaUserCircle, FaEdit, FaEye } from "react-icons/fa";
import { auth, db, rtdb } from "../firebase";
import {
  updateProfile,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from "firebase/auth";
import { ref as rdbRef, get, update } from "firebase/database";
// Switch to service-based fetching (supports Firestore or RTDB)
import { fetchEntries as fetchEntriesSvc } from "../services/entries";
import { useNavigate } from "react-router-dom";
import { saveEntry as saveEntrySvc } from "../services/entries";

export default function Settings() {
  const user = auth.currentUser;
  const navigate = useNavigate();

  // Persistent theme
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem("darkMode");
    return savedTheme ? JSON.parse(savedTheme) : false;
  });

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(isDarkMode));
  }, [isDarkMode]);

  const [profilePic, setProfilePic] = useState(user?.photoURL || "");
  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordChangeDate, setPasswordChangeDate] = useState("");
  const [profileMsg, setProfileMsg] = useState("");
  const [entriesCount, setEntriesCount] = useState(0);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState("");

  const theme = {
    background: isDarkMode
      ? "linear-gradient(135deg, #0f172a, #1e293b)"
      : "linear-gradient(135deg, #e0f2fe, #ffffff)",
    text: isDarkMode ? "#f9fafb" : "#111827",
    cardBg: isDarkMode ? "#1e293b" : "#ffffff",
    inputBg: isDarkMode ? "#334155" : "#ffffff",
    border: isDarkMode ? "#475569" : "#d1d5db",
    buttonBg: isDarkMode ? "#3b82f6" : "#2563eb",
    accent: isDarkMode ? "#60A5FA" : "#2563EB",
    heading: isDarkMode ? "#93C5FD" : "#1E40AF",
  };

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Use auth profile directly instead of a separate users collection
        setDisplayName(user.displayName || "");
        setProfilePic(user.photoURL || "");

        const allEntries = await fetchEntriesSvc(user.uid);
        setEntriesCount(allEntries.length);
        setFavoritesCount(allEntries.filter((e) => e.favorite).length);

        // Fetch last password change timestamp from RTDB if available
        try {
          const snap = await get(rdbRef(rtdb, `users/${user.uid}/passwordUpdatedAt`));
          const ts = snap.val();
          if (ts) setPasswordChangeDate(new Date(ts).toLocaleString());
        } catch (_) {}
      } catch (err) {
        console.error(err);
      }
    };
    fetchUserData();
  }, [user]);

  const handleProfilePicChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setProfilePic(event.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    try {
      await updateProfile(auth.currentUser, {
        displayName,
        photoURL: profilePic,
      });
      setProfileMsg("✅ Profile updated successfully!");
      setTimeout(() => setProfileMsg(""), 3000);
            {/* Seed sample data */}
            <div style={{ marginTop: "16px", display: "flex", alignItems: "center", gap: "10px" }}>
              <button
                onClick={handleSeedSampleEntries}
                disabled={seeding}
                style={{
                  backgroundColor: seeding ? "#94a3b8" : theme.accent,
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  padding: "8px 14px",
                  cursor: seeding ? "not-allowed" : "pointer",
                  fontWeight: 600,
                }}
              >
                {seeding ? "Seeding..." : "Seed 3 Sample Entries"}
              </button>
              {seedMsg && <span style={{ color: "#10b981", fontWeight: 600 }}>{seedMsg}</span>}
            </div>

    } catch (err) {
      alert("Error updating profile: " + err.message);
    }
  };

  const handlePasswordUpdate = async () => {
    try {
      const credential = EmailAuthProvider.credential(user.email, oldPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      // Persist a metadata timestamp in RTDB (never store passwords)
      const now = Date.now();
      await update(rdbRef(rtdb, `users/${user.uid}`), { passwordUpdatedAt: now });
      setPasswordChangeDate(new Date(now).toLocaleString());
      setShowPasswordModal(false);
      setOldPassword("");
      setNewPassword("");
      alert("Password updated successfully!");
    } catch (err) {
      alert("Error updating password: " + err.message);
    }
  };

  const handleSeedSampleEntries = async () => {
    if (!user?.uid) {
      alert("Please sign in to seed sample entries.");
      return;
    }
    setSeeding(true);
    setSeedMsg("");
    try {
      const samples = [
        {
          title: "Morning reflections",
          description: "Feeling grateful for the morning sun.",
          date: new Date().toISOString(),
          images: [],
          videos: [],
          favorite: false,
        },
        {
          title: "Workout summary",
          description: "Leg day complete!",
          date: new Date(Date.now() - 3600 * 1000).toISOString(),
          images: [],
          videos: [],
          favorite: true,
        },
        {
          title: "Daily gratitude",
          description: "Thankful for my friends and family.",
          date: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
          images: [],
          videos: [],
          favorite: false,
        },
      ];
      for (const s of samples) {
        await saveEntrySvc(s, user.uid);
      }
      setSeedMsg("✅ Seeded 3 sample entries into the 'entries' collection.");
      // refresh counts
      try {
        const allEntries = await fetchEntriesSvc(user.uid);
        setEntriesCount(allEntries.length);
        setFavoritesCount(allEntries.filter((e) => e.favorite).length);
      } catch (e) {}
    } catch (e) {
      alert("Failed to seed sample entries: " + (e?.message || e));
    } finally {
      setSeeding(false);
      setTimeout(() => setSeedMsg(""), 4000);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        background: theme.background,
        color: theme.text,
        minHeight: "100vh",
        width: "100vw",
        overflow: "hidden",
        transition: "all 0.3s ease",
      }}
    >
      <Sidebar isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflowY: "auto",
          padding: "30px 50px",
          boxSizing: "border-box",
          scrollbarWidth: "thin",
          scrollbarColor: `${theme.accent} ${theme.cardBg}`,
        }}
      >
        <h2
          style={{
            color: theme.accent,
            marginBottom: "30px",
            fontWeight: "700",
            fontSize: "1.6rem",
          }}
        >
          ⚙️ Settings
        </h2>

        {/* Top Two Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
            gap: "30px",
          }}
        >
          {/* Profile */}
          <div
            style={{
              backgroundColor: theme.cardBg,
              padding: "25px",
              borderRadius: "16px",
              boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
              transition: "transform 0.2s ease",
            }}
          >
            <h2 style={{ color: theme.accent, marginBottom: "20px" }}>
              👤 Profile
            </h2>

            <div
              style={{
                position: "relative",
                width: "120px",
                marginBottom: "20px",
              }}
            >
              {profilePic ? (
                <img
                  src={profilePic}
                  alt="Profile"
                  style={{
                    width: "120px",
                    height: "120px",
                    borderRadius: "50%",
                    objectFit: "cover",
                    border: `3px solid ${theme.accent}`,
                  }}
                />
              ) : (
                <FaUserCircle size={120} color={theme.accent} />
              )}
              <label
                style={{
                  position: "absolute",
                  bottom: "0",
                  right: "0",
                  cursor: "pointer",
                }}
              >
                <FaEdit color={theme.buttonBg} size={20} />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProfilePicChange}
                  style={{ display: "none" }}
                />
              </label>
            </div>

            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Display Name"
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "8px",
                border: `1px solid ${theme.border}`,
                backgroundColor: theme.inputBg,
                color: theme.text,
                marginBottom: "15px",
              }}
            />

            <input
              type="text"
              value={email}
              disabled
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "8px",
                border: `1px solid ${theme.border}`,
                backgroundColor: theme.inputBg,
                color: theme.text,
                marginBottom: "15px",
              }}
            />

            <button
              onClick={handleSaveProfile}
              style={{
                padding: "10px 20px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: theme.buttonBg,
                color: "white",
                cursor: "pointer",
                fontWeight: "600",
                transition: "background 0.2s ease",
              }}
            >
              Save Profile
            </button>

            {profileMsg && (
              <p
                style={{
                  color: "#10b981",
                  marginTop: "10px",
                  fontWeight: "600",
                }}
              >
                {profileMsg}
              </p>
            )}
          </div>

          {/* Email & Password */}
          <div
            style={{
              backgroundColor: theme.cardBg,
              padding: "25px",
              borderRadius: "16px",
              boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
            }}
          >
            <h2 style={{ color: theme.accent, marginBottom: "20px" }}>
              🔐 Email & Password
            </h2>

            <p>
              <strong>Email:</strong> {email}
            </p>
            <p>
              <strong>Last Password Change:</strong>{" "}
              {passwordChangeDate || "Never"}
            </p>

            <button
              onClick={() => setShowPasswordModal(true)}
              style={{
                marginTop: "15px",
                padding: "10px 15px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: theme.buttonBg,
                color: "white",
                cursor: "pointer",
                fontWeight: "600",
              }}
            >
              Change Password
            </button>
          </div>
        </div>

        {/* Journal Stats */}
        <div
          style={{
            marginTop: "30px",
            backgroundColor: theme.cardBg,
            padding: "25px",
            borderRadius: "16px",
            boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
          }}
        >
          <h2 style={{ color: theme.accent }}>📊 Journal Stats</h2>
          <div style={{ marginTop: "15px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "10px",
              }}
            >
              <p>Total Entries: {entriesCount}</p>
              <button
                onClick={() => navigate("/list-of-entries")}
                style={{
                  backgroundColor: "#10b981",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  padding: "6px 12px",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                <FaEye /> View
              </button>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <p>Favorite Entries: {favoritesCount}</p>
              <button
                onClick={() => navigate("/favorites")}
                style={{
                  backgroundColor: "#f59e0b",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  padding: "6px 12px",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                <FaEye /> View
              </button>
            </div>
          </div>
        </div>

        <div style={{ height: "40px" }} />
      </div>

      {/* Password Modal */}
      {showPasswordModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
            padding: "20px",
          }}
          onClick={() => setShowPasswordModal(false)}
        >
          <div
            style={{
              backgroundColor: theme.cardBg,
              padding: "30px",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "400px",
              position: "relative",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 8px 25px rgba(0,0,0,0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ color: theme.accent, marginBottom: "20px" }}>
              Change Password
            </h2>

            <input
              type="password"
              placeholder="Old Password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "10px",
                marginBottom: "15px",
                borderRadius: "8px",
                border: `1px solid ${theme.border}`,
                backgroundColor: theme.inputBg,
                color: theme.text,
              }}
            />

            <input
              type="password"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "10px",
                marginBottom: "20px",
                borderRadius: "8px",
                border: `1px solid ${theme.border}`,
                backgroundColor: theme.inputBg,
                color: theme.text,
              }}
            />

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
              }}
            >
              <button
                onClick={() => setShowPasswordModal(false)}
                style={{
                  padding: "10px 20px",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: "#ef4444",
                  color: "white",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                Cancel
              </button>
              <button
                onClick={handlePasswordUpdate}
                style={{
                  padding: "10px 20px",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: theme.buttonBg,
                  color: "white",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
