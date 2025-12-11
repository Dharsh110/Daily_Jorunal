import { useState, useEffect } from "react";
import { auth } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import { fetchEntries, saveEntry as saveEntrySvc, deleteEntry as deleteEntrySvc, toggleFavorite as toggleFavoriteSvc } from "../services/entries";
import { useNavigate } from "react-router-dom";
import {
  FaPlus,
  FaEdit,
  FaStar,
  FaRegStar,
  FaTimes,
  FaTrash,
} from "react-icons/fa";
import Sidebar from "../Sidebar";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = auth.currentUser;

  // ✅ Persistent Dark Mode
  const [isDarkMode, setIsDarkMode] = useState(
    localStorage.getItem("darkMode") === "true"
  );

  useEffect(() => {
    localStorage.setItem("darkMode", isDarkMode);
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
  const [loginDate] = useState(new Date().toLocaleString());
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewContent, setViewContent] = useState({});

  // Add/Edit Entry modal states
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newImages, setNewImages] = useState([]);
  const [newVideos, setNewVideos] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const handleLogout = async () => {
    await auth.signOut();
    navigate("/");
  };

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

  const handleViewContent = (entry) => {
    setViewContent(entry);
    setShowViewModal(true);
  };

  const handleAddEntryClick = () => {
    setEditingId(null);
    setNewTitle("");
    setNewDescription("");
    setNewDate("");
    setNewImages([]);
    setNewVideos([]);
    setShowAddModal(true);
  };

  const handleEditEntry = (entry) => {
    setEditingId(entry.id);
    setNewTitle(entry.title);
    setNewDescription(entry.description || "");
    setNewDate(entry.date || "");
    setNewImages(entry.images || []);
    setNewVideos(entry.videos || []);
    setShowAddModal(true);
  };

  // ✅ DELETE ENTRY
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

  const handleAddEntrySubmit = async () => {
    if (!currentUserId) {
      alert("Please sign in to save entries.");
      return;
    }
    try {
      const payload = {
        id: editingId,
        title: newTitle,
        description: newDescription,
        date: newDate,
        images: newImages,
        videos: newVideos,
        favorite: false,
      };
      const saved = await saveEntrySvc(payload, currentUserId);
      setEntries((prev) => {
        const exists = prev.some((e) => e.id === saved.id);
        return exists ? prev.map((e) => (e.id === saved.id ? saved : e)) : [saved, ...prev];
      });
      setEditingId(null);
      setNewTitle("");
      setNewDescription("");
      setNewDate("");
      setNewImages([]);
      setNewVideos([]);
      setShowAddModal(false);
    } catch (e) {
      console.error(e);
      alert("Failed to save entry.");
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) =>
        setNewImages((prev) => [...prev, event.target.result]);
      reader.readAsDataURL(file);
    });
  };

  const handleVideoUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) =>
        setNewVideos((prev) => [...prev, event.target.result]);
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) =>
    setNewImages(newImages.filter((_, i) => i !== index));
  const removeVideo = (index) =>
    setNewVideos(newVideos.filter((_, i) => i !== index));

  const theme = {
    background: isDarkMode
      ? "linear-gradient(135deg, #0f172a, #1e293b)"
      : "linear-gradient(135deg, #e0f2fe, #ffffff)",
    text: isDarkMode ? "#f9fafb" : "#111827",
    cardBg: isDarkMode ? "#1e293b" : "#ffffff",
    buttonBg: "#2563EB",
    accent: isDarkMode ? "#60A5FA" : "#2563EB",
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        width: "100vw",
        background: theme.background,
        color: theme.text,
        transition: "all 0.3s ease",
        fontFamily: "Inter, sans-serif",
        position: "relative",
      }}
    >
      {/* Sidebar */}
      <Sidebar isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />

      {/* MAIN CONTENT */}
      <div
        style={{
          flex: 1,
          padding: "30px 40px",
          position: "relative",
          overflowY: "auto",
        }}
      >
        {/* HEADER */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginBottom: "30px",
            gap: "10px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <h2 style={{ color: theme.accent }}>Dashboard</h2>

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

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <h3 style={{ fontWeight: "700", margin: 0 }}>Recent Entries</h3>
            <p style={{ margin: 0 }}>
              Total Entries: <strong>{entries.length}</strong>
            </p>
          </div>
        </div>

        {/* Entries List */}
        {entries.map((entry) => (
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
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-4px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h3 style={{ margin: 0, color: theme.accent }}>{entry.title}</h3>
              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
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
                {entry.favorite ? (
                  <FaStar
                    style={{ cursor: "pointer", color: "gold" }}
                    onClick={() => toggleFavorite(entry.id)}
                  />
                ) : (
                  <FaRegStar
                    style={{ cursor: "pointer", color: theme.text }}
                    onClick={() => toggleFavorite(entry.id)}
                  />
                )}
              </div>
            </div>

            {entry.date && (
              <p>
                <strong>Date:</strong> {new Date(entry.date).toLocaleString()}
              </p>
            )}
            {entry.description && <p>{entry.description}</p>}
          </div>
        ))}

        {/* Floating Add Button */}
        <button
          onClick={handleAddEntryClick}
          style={{
            position: "fixed",
            bottom: "30px",
            right: "40px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            backgroundColor: theme.buttonBg,
            color: "white",
            border: "none",
            padding: "14px 22px",
            borderRadius: "50px",
            cursor: "pointer",
            fontWeight: "600",
            boxShadow: "0 4px 10px rgba(244, 235, 235, 0.2)",
            transition: "all 0.2s ease",
          }}
        >
          <FaPlus /> Add Entry
        </button>

        {/* MODALS (unchanged) */}
        {/* Add Modal, View Modal, Profile Modal are same as before */}
        {/* ... the rest of your code remains unchanged ... */}

       
{/* ✅ ADD ENTRY MODAL (Modified Inputs/Textareas) */}
        {showAddModal && (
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
              overflowY: "auto",
              padding: "20px",
            }}
            onClick={() => setShowAddModal(false)}
          >
            <div
              style={{
                backgroundColor: theme.cardBg,
                padding: "30px",
                borderRadius: "16px",
                width: "100%",
                maxWidth: "500px",
                textAlign: "left",
                position: "relative",
                boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
                maxHeight: "90vh",
                overflowY: "auto",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <FaTimes
                onClick={() => setShowAddModal(false)}
                style={{
                  position: "absolute",
                  top: "15px",
                  right: "15px",
                  cursor: "pointer",
                  color: theme.text,
                  fontSize: "1.2rem",
                }}
              />

              <h2 style={{ marginBottom: "20px" }}>Add New Entry</h2>

              <label style={{ display: "block", marginBottom: "10px" }}>
                Title:
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px",
                    marginTop: "5px",
                    backgroundColor: isDarkMode ? "#1e293b" : "#f9fafb",
                    color: isDarkMode ? "#ffffff" : "#000000",
                    border: "1px solid #ccc",
                    borderRadius: "6px",
                  }}
                />
              </label>

              <label style={{ display: "block", marginBottom: "10px" }}>
                Date & Time:
                <input
                  type="datetime-local"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px",
                    marginTop: "5px",
                    backgroundColor: isDarkMode ? "#1e293b" : "#f9fafb",
                    color: isDarkMode ? "#ffffff" : "#000000",
                    border: "1px solid #ccc",
                    borderRadius: "6px",
                  }}
                />
              </label>

              <label style={{ display: "block", marginBottom: "10px" }}>
                Description:
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px",
                    marginTop: "5px",
                    resize: "vertical",
                    backgroundColor: isDarkMode ? "#1e293b" : "#f9fafb",
                    color: isDarkMode ? "#ffffff" : "#000000",
                    border: "1px solid #ccc",
                    borderRadius: "6px",
                  }}
                  rows={4}
                />
              </label>

              {/* IMAGE UPLOAD */}
              <label style={{ display: "block", marginBottom: "10px" }}>
                Images:
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  style={{
                    display: "block",
                    marginTop: "5px",
                    color: isDarkMode ? "#ffffff" : "#000000",
                  }}
                  onChange={handleImageUpload}
                />
              </label>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "10px",
                  marginBottom: "10px",
                }}
              >
                {newImages.map((img, idx) => (
                  <div key={idx} style={{ position: "relative" }}>
                    <img
                      src={img}
                      alt={`upload-${idx}`}
                      style={{
                        width: "70px",
                        height: "70px",
                        objectFit: "cover",
                        borderRadius: "6px",
                      }}
                    />
                    <FaTimes
                      onClick={() => removeImage(idx)}
                      style={{
                        position: "absolute",
                        top: "-5px",
                        right: "-5px",
                        background: "white",
                        borderRadius: "50%",
                        cursor: "pointer",
                        padding: "2px",
                        color: "red",
                        fontSize: "0.8rem",
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* VIDEO/AUDIO UPLOAD */}
              <label style={{ display: "block", marginBottom: "10px" }}>
                Videos / Audio:
                <input
                  type="file"
                  accept="video/*,audio/*"
                  multiple
                  style={{
                    display: "block",
                    marginTop: "5px",
                    color: isDarkMode ? "#ffffff" : "#000000",
                  }}
                  onChange={handleVideoUpload}
                />
              </label>

              {/* BUTTONS */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                }}
              >
                <button
                  onClick={() => setShowAddModal(false)}
                  style={{
                    padding: "10px 20px",
                    borderRadius: "6px",
                    border: "none",
                    backgroundColor: "#ef4444",
                    color: "white",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddEntrySubmit}
                  style={{
                    padding: "10px 20px",
                    borderRadius: "6px",
                    border: "none",
                    backgroundColor: theme.buttonBg,
                    color: "white",
                    cursor: "pointer",
                  }}
                >
                  Submit
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PROFILE MODAL and VIEW MODAL remain unchanged */}
          {/* View Modal with Scroll */}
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
                scrollbarWidth: "thin",
                scrollbarColor: `${theme.accent} transparent`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <style>
                {`
                  /* Custom Scrollbar */
                  ::-webkit-scrollbar {
                    width: 8px;
                  }
                  ::-webkit-scrollbar-track {
                    background: transparent;
                  }
                  ::-webkit-scrollbar-thumb {
                    background-color: ${theme.accent};
                    border-radius: 6px;
                  }
                  ::-webkit-scrollbar-thumb:hover {
                    background-color: ${isDarkMode ? "#93c5fd" : "#1d4ed8"};
                  }
                `}
              </style>
        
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
        
              <h3>Title:<br/>{viewContent.title}</h3>
              <p>
                <strong>Date:<br/></strong>{" "}
                {viewContent.date
                  ? new Date(viewContent.date).toLocaleString()
                  : ""}
              </p>
              <p><h3>Description:</h3>{viewContent.description}</p>
        
              {/* Images */}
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
        
              {/* Videos */}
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
        
              {/* Audios */}
              {viewContent.audios?.map((aud, idx) => (
                <audio
                  key={idx}
                  src={aud}
                  controls
                  style={{ width: "100%" }}
                />
              ))}
            </div>
          </div>
        )}
                
                {/* PROFILE MODAL */}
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
