import React, { useState, useEffect } from "react";
import axios from "axios";
import API_BASE_URL from "../config";
import "./Profile.css";

const AdminProfile = () => {
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      const userStr = localStorage.getItem("user");
      if (!userStr) {
        setError("User not logged in");
        setLoading(false);
        return;
      }

      try {
        const userData = JSON.parse(userStr);
        const response = await axios.get(`${API_BASE_URL}/auth/profile/${userData.id}`);
        setProfileData(response.data);
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError("Failed to load profile data");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="profile-container">
        <div className="loading">Loading profile...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-container">
        <div className="error">{error}</div>
      </div>
    );
  }

  return (
    <div className="profile-container admin-profile">
      <header className="profile-header">
        <h1>👤 Admin Profile</h1>
        <p>View your admin account information</p>
        <div className="role-badge admin-badge">🔧 Administrator</div>
      </header>

      <div className="profile-content">
        <div className="profile-section">
          <h2>Account Information</h2>
          <div className="profile-form">
            <div className="form-group">
              <label>Full Name</label>
              <p className="field-value">{profileData.name}</p>
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <p className="field-value">{profileData.email}</p>
            </div>

            <div className="form-group">
              <label>Role</label>
              <p className="field-value">{profileData.role}</p>
            </div>

            <div className="form-group">
              <label>Total Users</label>
              <p className="field-value">{profileData.totalUsers}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
