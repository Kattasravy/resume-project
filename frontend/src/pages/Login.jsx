import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import API_BASE_URL from "../config";
import "./Login.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast.warn("Please enter both email and password.", { autoClose: 2000 });
      return;
    }

    try {
      const res = await axios.post(`${API_BASE_URL}/auth/login`, { email, password });

      // Store user data in localStorage
      const userData = {
        id: res.data.user.id,
        name: res.data.user.name || "User",
        email: res.data.user.email,
        role: res.data.user.role || "user"
      };
      localStorage.setItem("user", JSON.stringify(userData));

      toast.success("Login Successful!", { autoClose: 2000 });

      setTimeout(() => {
        navigate("/");
      }, 2000);

    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || "Login failed. Please try again.";
      toast.error(msg, { autoClose: 3000 });
    }
  };

  return (
    <div className="login-container">
      <h2>Login</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />
        </div>

        <div className="form-group">
          <label>Password:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />
        </div>

        <button type="submit" className="login-button">Login</button>
      </form>

      <p>
        Don't have an account? <Link to="/signup">Sign up</Link>
      </p>

      <Link to="/" className="back-link">← Back to Home</Link>

      {/* Toast notifications */}
      <ToastContainer />
    </div>
  );
};

export default Login;
