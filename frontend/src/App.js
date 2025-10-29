// ...existing code...
import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Landing from "./pages/Landing";
import Home from "./pages/Home";
import EligibilityPage from "./pages/EligibilityPage";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import UserDashboard from "./pages/UserDashboard";
import UserProfile from "./pages/UserProfile";
import AdminProfile from "./pages/AdminProfile";
import "./App.css";

function App() {
  // initialize role from localStorage (fallback to "user")
  const [role, setRole] = useState(() => {
    try {
      const raw = localStorage.getItem("user");
      if (!raw) return "user";
      const parsed = JSON.parse(raw);
      return parsed.role || "user";
    } catch {
      return "user";
    }
  });

  // update state and persist to localStorage
  const handleSetRole = (newRole) => {
    setRole(newRole);
    try {
      localStorage.setItem("user", JSON.stringify({ role: newRole }));
    } catch {}
  };

  return (
    <Router>
      <div className="App">
        <Navbar role={role} setRole={handleSetRole} />

        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/home" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/checker" element={<EligibilityPage />} />
          <Route
            path="/profile"
            element={role === "admin" ? <AdminProfile /> : <UserProfile />}
          />

          {/* Protect admin dashboard: only allow when role === "admin" */}
          <Route
            path="/dashboard"
            element={role === "admin" ? <AdminDashboard /> : <Navigate to="/" replace />}
          />

          {/* User Dashboard: accessible to logged-in users */}
          <Route path="/user-dashboard" element={<UserDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
// ...existing code...
