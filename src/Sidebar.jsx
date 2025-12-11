// src/Sidebar.jsx
import { FaHome, FaList, FaHeart, FaCog, FaSignOutAlt } from "react-icons/fa";
import { auth } from "./firebase";
import { useNavigate, useLocation } from "react-router-dom";

export default function Sidebar({ isDarkMode, setIsDarkMode }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await auth.signOut();
    navigate("/");
  };

  const theme = {
    sidebarBg: isDarkMode ? "#0f172a" : "#f8fafc",
    accent: isDarkMode ? "#60A5FA" : "#2563EB",
    activeBg: isDarkMode ? "#1e293b" : "#e0f2fe",
  };

  const menuItems = [
    { icon: <FaHome />, label: "Dashboard", path: "/dashboard" },
    { icon: <FaList />, label: "List of Entries", path: "/list-of-entries" },
    { icon: <FaHeart />, label: "Favourites", path: "/favorites" },
    { icon: <FaCog />, label: "Settings", path: "/settings" },
  ];

  const handleThemeToggle = () => {
    setIsDarkMode(!isDarkMode);
    localStorage.setItem("darkMode", !isDarkMode); // persist theme
  };

  return (
    <div
      style={{
        width: "230px",
        backgroundColor: theme.sidebarBg,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "20px",
        boxShadow: isDarkMode
          ? "2px 0 10px rgba(0,0,0,0.4)"
          : "2px 0 10px rgba(0,0,0,0.1)",
      }}
    >
      {/* Logo / Title */}
      <div>
        <h2
          style={{
            textAlign: "center",
            color: theme.accent,
            fontSize: "1.5rem",
            marginBottom: "1.5rem",
            fontWeight: "700",
          }}
        >
          My Daily Journal
        </h2>

        {/* Menu Items */}
        <ul style={{ listStyle: "none", padding: 0 }}>
          {menuItems.map((item, index) => {
            const isActive = location.pathname === item.path;
            return (
              <li
                key={index}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  margin: "12px 0",
                  cursor: item.path ? "pointer" : "default",
                  padding: "8px 12px",
                  borderRadius: "8px",
                  transition: "0.2s ease",
                  backgroundColor: isActive ? theme.activeBg : "transparent",
                  color: isActive
                    ? theme.accent
                    : isDarkMode
                    ? "#f9fafb"
                    : "#111827",
                  fontWeight: isActive ? "600" : "500",
                }}
                onMouseOver={(e) =>
                  !isActive &&
                  (e.currentTarget.style.backgroundColor = isDarkMode
                    ? "#1e293b"
                    : "#e2e8f0")
                }
                onMouseOut={(e) =>
                  !isActive && (e.currentTarget.style.backgroundColor = "transparent")
                }
                onClick={() => item.path && navigate(item.path)}
              >
                {item.icon} {item.label}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Bottom Controls */}
      <div>
        <label style={{ fontSize: "0.9rem", display: "block", marginBottom: "10px" }}>
          <input
            type="checkbox"
            checked={isDarkMode}
            onChange={handleThemeToggle}
            style={{ marginRight: "6px" }}
          />
          Dark Mode
        </label>

        <button
          onClick={handleLogout}
          style={{
            width: "100%",
            backgroundColor: "#ef4444",
            color: "white",
            border: "none",
            padding: "10px",
            borderRadius: "6px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            fontWeight: "600",
          }}
        >
          <FaSignOutAlt /> Logout
        </button>
      </div>
    </div>
  );
}
