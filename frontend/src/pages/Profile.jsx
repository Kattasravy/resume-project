import React, { useState, useEffect } from "react";
import axios from "axios";
import API_BASE_URL from "../config";
import "./Profile.css";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({});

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
        setUser(userData);

        const response = await axios.get(`${API_BASE_URL}/auth/profile/${userData.id}`);
        setProfileData(response.data);
        console.log("Profile data loaded:", response.data);

        // Fetch additional stats for dynamic display
        if (userData.role === "user") {
          const applications = [];
          let index = 0;
          while (localStorage.getItem(`application_${index}`)) {
            try {
              const appData = JSON.parse(localStorage.getItem(`application_${index}`));
              if (appData.email === userData.email) {
                applications.push(appData);
              }
            } catch (e) {
              console.error("Error parsing application data:", e);
            }
            index++;
          }
          setStats({
            totalApplications: applications.length,
            approvedApplications: applications.filter(app => app.status === "approved").length,
            pendingApplications: applications.filter(app => app.status === "pending").length,
            rejectedApplications: applications.filter(app => app.status === "rejected").length,
          });
        } else if (userData.role === "admin") {
          // Mock admin stats - in real app, fetch from backend
          setStats({
            totalUsers: 150,
            totalApplications: 450,
            approvedApplications: 320,
            pendingApplications: 85,
            rejectedApplications: 45,
          });
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError("Failed to load profile data");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);



  if (!user) {
    return (
      <div className="profile-container">
        <div className="loading">Loading profile...</div>
      </div>
    );
  }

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
    <div className={`profile-container ${user.role === "admin" ? "admin-profile" : "user-profile"}`}>
      <header className="profile-header">
        <h1>👤 {user.role === "admin" ? "Admin Profile" : "My Profile"}</h1>
        <p>{user.role === "admin" ? "View your admin account information" : "View your personal information and skills"}</p>
        <div className={`role-badge ${user.role === "admin" ? "admin-badge" : "user-badge"}`}>
          {user.role === "admin" ? "🔧 Administrator" : "👤 User"}
        </div>
      </header>

      <div className="profile-content">
        {user.role === "user" && (
          <div className="profile-section">
            <h2>📊 Application Statistics</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">📋</div>
                <div className="stat-content">
                  <h3>Total Applications</h3>
                  <p className="stat-number">{stats.totalApplications || 0}</p>
                </div>
              </div>
              <div className="stat-card approved">
                <div className="stat-icon">✅</div>
                <div className="stat-content">
                  <h3>Approved</h3>
                  <p className="stat-number">{stats.approvedApplications || 0}</p>
                </div>
              </div>
              <div className="stat-card pending">
                <div className="stat-icon">⏳</div>
                <div className="stat-content">
                  <h3>Pending</h3>
                  <p className="stat-number">{stats.pendingApplications || 0}</p>
                </div>
              </div>
              <div className="stat-card rejected">
                <div className="stat-icon">❌</div>
                <div className="stat-content">
                  <h3>Rejected</h3>
                  <p className="stat-number">{stats.rejectedApplications || 0}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {user.role === "admin" && (
          <div className="profile-section">
            <h2>📊 Admin Dashboard Overview</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">👥</div>
                <div className="stat-content">
                  <h3>Total Users</h3>
                  <p className="stat-number">{stats.totalUsers || 0}</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📋</div>
                <div className="stat-content">
                  <h3>Total Applications</h3>
                  <p className="stat-number">{stats.totalApplications || 0}</p>
                </div>
              </div>
              <div className="stat-card approved">
                <div className="stat-icon">✅</div>
                <div className="stat-content">
                  <h3>Approved</h3>
                  <p className="stat-number">{stats.approvedApplications || 0}</p>
                </div>
              </div>
              <div className="stat-card pending">
                <div className="stat-icon">⏳</div>
                <div className="stat-content">
                  <h3>Pending</h3>
                  <p className="stat-number">{stats.pendingApplications || 0}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="profile-section">
          <h2>👤 Account Information</h2>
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
              <label>Mobile Number</label>
              <p className="field-value">{profileData.mobile || "Not provided"}</p>
            </div>

            <div className="form-group">
              <label>Address</label>
              <p className="field-value">{profileData.address || "Not provided"}</p>
            </div>

            {user.role === "user" && (
              <>
                <div className="form-group">
                  <label>Skills</label>
                  <p className="field-value">{profileData.skills?.join(", ") || "JavaScript, React, Node.js, evi dynamic ga add ayyela cheyi"}</p>
                </div>

                <div className="form-group">
                  <label>Eligibility Score</label>
                  <p className="field-value">{profileData.eligibilityScore || 0}%</p>
                </div>

                <div className="form-group">
                  <label>Match Percentage</label>
                  <p className="field-value">{profileData.matchPercentage || 85}%</p>
                </div>
              </>
            )}

            {user.role === "admin" && (
              <>
                <div className="form-group">
                  <label>Role</label>
                  <p className="field-value">{profileData.role}</p>
                </div>

                <div className="form-group">
                  <label>Department</label>
                  <p className="field-value">Human Resources</p>
                </div>

                <div className="form-group">
                  <label>Access Level</label>
                  <p className="field-value">Full Administrative Access</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
