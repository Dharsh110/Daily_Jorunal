/*
import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <p>
          Edit <code>src/App.jsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  )
}

export default App
*/
/*
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
*/

// src/App.jsx
import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ListEntries from "./pages/ListEntries";
import AddEntry from "./pages/AddEntry";
import Favorites from "./pages/Favorites";
import Settings from "./pages/Settings";
//import ModifyEntries from "./pages/ModifyEntries";
//import Profile from "./pages/Profile";



// Protected Route
function PrivateRoute({ children }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) return <div>Loading...</div>;
  return user ? children : <Navigate to="/" />;
}

function App() {
  // Load theme from localStorage or default to false
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem("darkMode");
    return savedTheme === "true";
  });

  useEffect(() => {
    localStorage.setItem("darkMode", isDarkMode);
  }, [isDarkMode]);

  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Login isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />} />
        <Route path="/register" element={<Register isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />} />

        {/* Private routes */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
            </PrivateRoute>
          }
        />
        <Route
          path="/list-of-entries"
          element={
            <PrivateRoute>
              <ListEntries isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
            </PrivateRoute>
          }
        />
        <Route
          path="/add-entry"
          element={
            <PrivateRoute>
              <AddEntry isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
            </PrivateRoute>
          }
        />
        <Route
          path="/favorites"
          element={
            <PrivateRoute>
              <Favorites isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
            </PrivateRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <PrivateRoute>
              <Settings isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
            </PrivateRoute>
          }
        />

        {/*<Route path="/profile" element={<Profile isDarkMode={isDarkMode} />} />

        <Route
          path="/modify-entries"
          element={
            <PrivateRoute>
              <ModifyEntries isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
            </PrivateRoute>
          }
        />*/}

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
