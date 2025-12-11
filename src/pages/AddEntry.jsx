import { useState, useEffect } from "react";
import { FaTimes } from "react-icons/fa";

export default function AddEntry({ onCancel, onSave, existingEntry, isDarkMode }) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState([]);
  const [videos, setVideos] = useState([]);

  // Load existing entry if editing
  useEffect(() => {
    if (existingEntry) {
      setTitle(existingEntry.title || "");
      setDate(existingEntry.date || "");
      setDescription(existingEntry.description || "");
      setImages(existingEntry.images || []);
      setVideos(existingEntry.videos || []);
    } else {
      setTitle("");
      setDate("");
      setDescription("");
      setImages([]);
      setVideos([]);
    }
  }, [existingEntry]);

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => setImages((prev) => [...prev, event.target.result]);
      reader.readAsDataURL(file);
    });
  };

  const handleVideoUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => setVideos((prev) => [...prev, event.target.result]);
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => setImages(images.filter((_, i) => i !== index));
  const removeVideo = (index) => setVideos(videos.filter((_, i) => i !== index));

  const handleSubmit = () => {
    if (!title.trim()) {
      alert("Please enter a title.");
      return;
    }
    onSave({ title, date, description, images, videos });
  };

  const theme = {
    cardBg: isDarkMode ? "#1e293b" : "#ffffff",
    text: isDarkMode ? "#f9fafb" : "#111827",
    inputBg: isDarkMode ? "#334155" : "#f9fafb",
    border: isDarkMode ? "#475569" : "#d1d5db",
    buttonBg: "#2563EB",
  };

  return (
    <div
      style={{
        maxHeight: "80vh",
        overflowY: "auto",
        overflowX: "hidden",
        padding: "10px 20px",
        backgroundColor: theme.cardBg,
        color: theme.text,
        borderRadius: "12px",
        scrollbarColor: "white transparent",
      }}
      className="custom-scroll"
    >
      <style>
        {`
        /* Custom white vertical scrollbar */
        .custom-scroll::-webkit-scrollbar {
          width: 10px;
        }
        .custom-scroll::-webkit-scrollbar-thumb {
          background-color: #ffffff;
          border-radius: 10px;
          border: 2px solid transparent;
          background-clip: content-box;
        }
        .custom-scroll::-webkit-scrollbar-track {
          background: transparent;
        }

        /* White file input button */
        input[type="file"]::-webkit-file-upload-button {
          background: white;
          border: 1px solid #d1d5db;
          color: #111827;
          padding: 6px 12px;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
        }

        input[type="file"]::file-selector-button {
          background: white;
          border: 1px solid #d1d5db;
          color: #111827;
          padding: 6px 12px;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
        }

        input[type="file"]::-webkit-file-upload-button:hover,
        input[type="file"]::file-selector-button:hover {
          background: #f3f4f6;
        }

        /* Force white date text */
        input[type="datetime-local"] {
          color: black !important;
        }

        /* Calendar icon white tint for dark mode */
        input[type="datetime-local"]::-webkit-calendar-picker-indicator {
          filter: invert(1);
        }
        `}
      </style>

      <h2 style={{ textAlign: "center", marginBottom: "20px", fontWeight: "700" }}>
        {existingEntry ? "Edit Entry" : "Add New Entry"}
      </h2>

      {/* Title */}
      <div style={{ marginBottom: "15px" }}>
        <label style={{ display: "block", marginBottom: "6px" }}>Title:</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter title"
          style={{
            width: "100%",
            padding: "10px",
            borderRadius: "8px",
            border: `1px solid ${theme.border}`,
            backgroundColor: theme.inputBg,
            color: theme.text,
          }}
        />
      </div>

      {/* Date */}
      <div style={{ marginBottom: "15px" }}>
        <label style={{ display: "block", marginBottom: "6px" }}>Date & Time:</label>
        <input
          type="datetime-local"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            borderRadius: "8px",
            border: `1px solid ${theme.border}`,
            backgroundColor: theme.inputBg,
            color: "white",
          }}
        />
      </div>

      {/* Description */}
      <div style={{ marginBottom: "15px" }}>
        <label style={{ display: "block", marginBottom: "6px" }}>Description:</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Write your thoughts..."
          rows={4}
          style={{
            width: "100%",
            padding: "10px",
            borderRadius: "8px",
            border: `1px solid ${theme.border}`,
            backgroundColor: theme.inputBg,
            color: theme.text,
            resize: "vertical",
          }}
        />
      </div>

      {/* Images */}
      <div style={{ marginBottom: "15px" }}>
        <label style={{ display: "block", marginBottom: "6px" }}>Images:</label>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleImageUpload}
          style={{
            display: "block",
            marginTop: "6px",
            marginBottom: "10px",
            cursor: "pointer",
            color: theme.text,
          }}
        />
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
          }}
        >
          {images.map((img, idx) => (
            <div key={idx} style={{ position: "relative" }}>
              <img
                src={img}
                alt={`upload-${idx}`}
                style={{
                  width: "80px",
                  height: "80px",
                  objectFit: "cover",
                  borderRadius: "8px",
                  border: `1px solid ${theme.border}`,
                }}
              />
              <FaTimes
                onClick={() => removeImage(idx)}
                style={{
                  position: "absolute",
                  top: "-6px",
                  right: "-6px",
                  background: "white",
                  borderRadius: "50%",
                  padding: "2px",
                  color: "red",
                  cursor: "pointer",
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Videos / Audio */}
      <div style={{ marginBottom: "20px" }}>
        <label style={{ display: "block", marginBottom: "6px" }}>Videos / Audio:</label>
        <input
          type="file"
          accept="video/*,audio/*"
          multiple
          onChange={handleVideoUpload}
          style={{
            display: "block",
            marginTop: "6px",
            marginBottom: "10px",
            cursor: "pointer",
            color: theme.text,
          }}
        />
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
          }}
        >
          {videos.map((vid, idx) => (
            <div key={idx} style={{ position: "relative" }}>
              <video
                src={vid}
                controls
                style={{
                  width: "120px",
                  height: "80px",
                  borderRadius: "8px",
                  border: `1px solid ${theme.border}`,
                }}
              />
              <FaTimes
                onClick={() => removeVideo(idx)}
                style={{
                  position: "absolute",
                  top: "-6px",
                  right: "-6px",
                  background: "white",
                  borderRadius: "50%",
                  padding: "2px",
                  color: "red",
                  cursor: "pointer",
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Buttons */}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "10px",
          marginTop: "25px",
        }}
      >
        <button
          onClick={onCancel}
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
          onClick={handleSubmit}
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
          {existingEntry ? "Update" : "Submit"}
        </button>
      </div>
    </div>
  );
}
