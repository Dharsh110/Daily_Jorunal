import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaPlus, FaEdit, FaStar, FaTimes, FaTrash } from "react-icons/fa";
import Sidebar from "../Sidebar";
import AddEntry from "./AddEntry";
import { auth } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import { fetchEntries, saveEntry as saveEntrySvc, deleteEntry as deleteEntrySvc, toggleFavorite as toggleFavoriteSvc } from "../services/entries";

export default function Favorites() {
  const navigate = useNavigate();
  const user = auth.currentUser;

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem("darkMode");
    return savedTheme ? JSON.parse(savedTheme) : false;
  });

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(isDarkMode));
  }, [isDarkMode]);

  const [entries, setEntries] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(auth.currentUser?.uid || null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setCurrentUserId(u?.uid || null);
      if (u?.uid) {
        try {
          const list = await fetchEntries(u.uid);
          setEntries(list);
        } catch (e) {
          console.error(e);
        }
      } else {
        setEntries([]);
      }
    });
    return () => unsub();
  }, []);

  const [profilePic, setProfilePic] = useState(
    user?.photoURL || "https://cdn-icons-png.flaticon.com/512/1077/1077114.png"
  );

  const [showProfile, setShowProfile] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewContent, setViewContent] = useState({});

  const favoriteEntries = entries.filter((e) => e.favorite);

  const toggleFavorite = async (id) => {
    const entry = entries.find((e) => e.id === id);
    if (!entry) return;
    const newVal = !entry.favorite;
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, favorite: newVal } : e)));
    try {
      await toggleFavoriteSvc(id, newVal, currentUserId);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddEntryClick = () => {
    setEditingEntry(null);
    setShowAddModal(true);
  };

  const handleEditEntry = (entry) => {
    setEditingEntry(entry);
    setShowAddModal(true);
  };

  const handleSaveEntry = async (newData) => {
    if (!currentUserId) {
      alert("Please sign in to save entries.");
      return;
    }
    try {
      const saved = await saveEntrySvc(
        { id: editingEntry?.id, favorite: true, ...newData },
        currentUserId
      );
      setEntries((prev) => {
        const exists = prev.some((e) => e.id === saved.id);
        return exists ? prev.map((e) => (e.id === saved.id ? saved : e)) : [saved, ...prev];
      });
      setShowAddModal(false);
      setEditingEntry(null);
    } catch (e) {
      console.error(e);
      alert("Failed to save entry.");
    }
  };

  const handleViewContent = (entry) => {
    setViewContent(entry);
    setShowViewModal(true);
  };

  // ✅ DELETE ENTRY FUNCTION
  const handleDeleteEntry = async (id) => {
    if (!window.confirm("Are you sure you want to delete this entry?")) return;
    try {
      await deleteEntrySvc(id, currentUserId);
      setEntries((prev) => prev.filter((entry) => entry.id !== id));
    } catch (e) {
      console.error(e);
      alert("Failed to delete entry.");
    }
  };

  const theme = {
    background: isDarkMode
      ? "linear-gradient(135deg, #0f172a, #1e293b)"
      : "linear-gradient(135deg, #e0f2fe, #ffffff)",
    text: isDarkMode ? "#f1f5f9" : "#111827",
    cardBg: isDarkMode ? "#1e293b" : "#ffffff",
    accent: isDarkMode ? "#60A5FA" : "#2563EB",
    buttonBg: isDarkMode ? "#3b82f6" : "#2563eb",
  };

  return (
    <div
      style={{
        display: "flex",
        width: "100vw",
        height: "100vh",
        background: theme.background,
        color: theme.text,
        overflow: "hidden",
        fontFamily: "Inter, sans-serif",
      }}
    >
      <Sidebar isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          padding: "2rem 3rem",
          overflowY: "auto",
          height: "100vh",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <div>
            <h2 style={{ color: theme.accent, marginBottom: "5px" }}>Favourites ❤️</h2>
            <p style={{ margin: 0 }}>
              Total	Favourites: <strong>{favoriteEntries.length}</strong>
            </p>
          </div>

          {/* Profile */}
          <img
            src={profilePic}
            alt="profile"
            style={{
              width: "45px",
              height: "45px",
              borderRadius: "50%",
              objectFit: "cover",
              border: `2px solid ${theme.accent}`,
              cursor: "pointer",
            }}
            title="Profile"
            onClick={() => setShowProfile(true)}
          />
        </div>

        {/* Favorite Entries List */}
        {favoriteEntries.length === 0 ? (
          <p>No favorite entries yet.</p>
        ) : (
          favoriteEntries.map((entry) => (
            <div
              key={entry.id}
              style={{
                backgroundColor: theme.cardBg,
                padding: "16px 20px",
                marginBottom: "15px",
                borderRadius: "10px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                boxShadow: isDarkMode
                  ? "0 2px 6px rgba(255,255,255,0.05)"
                  : "0 2px 6px rgba(0,0,0,0.1)",
                transition: "transform 0.2s ease, box-shadow 0.3s ease",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                {/* 💙 Title in Accent Blue */}
                <h3 style={{ margin: 0, color: theme.accent }}>{entry.title}</h3>

                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <FaEdit
                    style={{ cursor: "pointer", color: theme.accent }}
                    title="Edit"
                    onClick={() => handleEditEntry(entry)}
                  />

                  <button
                    onClick={() => handleViewContent(entry)}
                    style={{
                      padding: "5px 10px",
                      borderRadius: "6px",
                      border: "none",
                      cursor: "pointer",
                      backgroundColor: theme.accent,
                      color: "white",
                      fontSize: "0.85rem",
                      fontWeight: "500",
                    }}
                  >
                    View
                  </button>

                  {/* ✅ DELETE BUTTON */}
                  <FaTrash
                    style={{ cursor: "pointer", color: "red" }}
                    title="Delete"
                    onClick={() => handleDeleteEntry(entry.id)}
                  />

                  <FaStar
                    style={{ cursor: "pointer", color: "gold" }}
                    title="Remove from Favorites"
                    onClick={() => toggleFavorite(entry.id)}
                  />
                </div>
              </div>

              {entry.date && (
                <p>
                  <strong>Date:</strong> {new Date(entry.date).toLocaleString()}
                </p>
              )}
              {entry.description && <p>{entry.description}</p>}
            </div>
          ))
        )}

        {/* Floating Add Button */}
        <button
          onClick={handleAddEntryClick}
          style={{
            position: "fixed",
            bottom: "30px",
            right: "40px",
            backgroundColor: theme.buttonBg,
            color: "white",
            border: "none",
            padding: "14px 22px",
            borderRadius: "50px",
            cursor: "pointer",
            fontWeight: "600",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
          }}
        >
          <FaPlus /> Add Entry
        </button>

        {/* Add/Edit Modal */}
        {showAddModal && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              backgroundColor: "rgba(0,0,0,0.6)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 1000,
              backdropFilter: "blur(4px)",
            }}
            onClick={() => setShowAddModal(false)}
          >
            <div
              style={{
                backgroundColor: theme.cardBg,
                color: theme.text,
                borderRadius: "16px",
                padding: "30px",
                width: "100%",
                maxWidth: "520px",
                boxShadow: "0 8px 25px rgba(0,0,0,0.25)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <AddEntry
                existingEntry={editingEntry}
                onCancel={() => setShowAddModal(false)}
                onSave={handleSaveEntry}
                isDarkMode={isDarkMode}
              />
            </div>
          </div>
        )}

        {/* View Modal */}
        {showViewModal && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              backgroundColor: "rgba(0,0,0,0.8)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 2000,
              padding: "20px",
              overflow: "hidden",
            }}
            onClick={() => setShowViewModal(false)}
          >
            <div
              style={{
                position: "relative",
                width: "90%",
                maxWidth: "700px",
                maxHeight: "85vh",
                overflowY: "auto",
                backgroundColor: theme.cardBg,
                color: theme.text,
                borderRadius: "12px",
                padding: "25px",
                display: "flex",
                flexDirection: "column",
                gap: "20px",
                boxShadow: "0 4px 25px rgba(0,0,0,0.3)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <FaTimes
                onClick={() => setShowViewModal(false)}
                style={{
                  position: "absolute",
                  top: "15px",
                  right: "15px",
                  fontSize: "24px",
                  cursor: "pointer",
                }}
              />

              <h3 style={{ color: theme.accent }}>
                Title:<br />{viewContent.title}
              </h3>
              <p>
                <strong>Date:<br /></strong>{" "}
                {viewContent.date
                  ? new Date(viewContent.date).toLocaleString()
                  : ""}
              </p>
              <h3>Description:</h3>
              <p>{viewContent.description}</p>

              {viewContent.images?.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "10px",
                    justifyContent: "center",
                  }}
                >
                  {viewContent.images.map((img, idx) => (
                    <img
                      key={idx}
                      src={img}
                      alt={`img-${idx}`}
                      style={{
                        maxWidth: "220px",
                        maxHeight: "160px",
                        objectFit: "cover",
                        borderRadius: "8px",
                      }}
                    />
                  ))}
                </div>
              )}

              {viewContent.videos?.map((vid, idx) => (
                <video
                  key={idx}
                  src={vid}
                  controls
                  style={{
                    maxWidth: "100%",
                    borderRadius: "8px",
                  }}
                />
              ))}

              {viewContent.audios?.map((aud, idx) => (
                <audio key={idx} src={aud} controls style={{ width: "100%" }} />
              ))}
            </div>
          </div>
        )}

        {/* Profile Modal */}
        {showProfile && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              backgroundColor: "rgba(0,0,0,0.6)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 1000,
            }}
            onClick={() => setShowProfile(false)}
          >
            <div
              style={{
                backgroundColor: theme.cardBg,
                padding: "30px",
                borderRadius: "16px",
                width: "360px",
                textAlign: "center",
                position: "relative",
                boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2 style={{ marginBottom: "20px" }}>User Profile</h2>

              <label>
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (event) => setProfilePic(event.target.result);
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                <img
                  src={profilePic}
                  alt="Profile"
                  style={{
                    width: "100px",
                    height: "100px",
                    borderRadius: "50%",
                    cursor: "pointer",
                    border: `3px solid ${theme.accent}`,
                    objectFit: "cover",
                  }}
                  title="Click to change"
                />
              </label>

              <p style={{ marginTop: "15px" }}>
                <strong>Email:</strong> {user?.email || "user@example.com"}
              </p>

              <button
                onClick={() => {
                  setShowProfile(false);
                  navigate("/settings");
                }}
                style={{
                  backgroundColor: theme.accent,
                  color: "white",
                  border: "none",
                  padding: "10px 20px",
                  borderRadius: "8px",
                  marginTop: "15px",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                Settings
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
