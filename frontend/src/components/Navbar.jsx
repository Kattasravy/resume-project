import React from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";

const Navbar = ({ role, setRole }) => {
  const user = JSON.parse(localStorage.getItem("user"));
  const userName = user ? user.name : null;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">Job Portal</Link>
      </div>

      <ul className="navbar-links">
        <li><Link to="/">Home</Link></li>
        {!userName && <li><Link to="/login">Login</Link></li>}
        {!userName && <li><Link to="/signup">Signup</Link></li>}
        {role === "user" && <li><Link to="/checker">Checker</Link></li>}
        {role === "user" && <li><Link to="/profile">Profile</Link></li>}
        {role === "admin" && <li><Link to="/dashboard">Admin Dashboard</Link></li>}
        {role === "admin" && <li><Link to="/profile">Admin Profile</Link></li>}
        {role === "user" && <li><Link to="/user-dashboard">My Dashboard</Link></li>}
        {userName && <li>Welcome, {userName} ({role})</li>}
      </ul>

      {/* Optional: Only show role selector if setRole is passed */}
      {setRole && (
        <div className="navbar-role">
          <label htmlFor="role-select">Role: </label>
          <select
            id="role-select"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
