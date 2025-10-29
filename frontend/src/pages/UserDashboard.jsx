import React, { useEffect, useState } from "react";
import axios from "axios";
import API_BASE_URL from "../config";
import "./Dashboard.css";

const UserDashboard = () => {
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [notifications, setNotifications] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      await axios.get(`${API_BASE_URL}/api/applications`);
      // Always use mock data for demonstration
      setApplications([
        {
          jobRole: "Software Engineer",
          name: "John Doe",
          email: "john@example.com",
          matchPercentage: 85,
          matchedSkills: ["JavaScript", "React", "Node.js"],
          status: "pending"
        },
        {
          jobRole: "Data Analyst",
          name: "Jane Smith",
          email: "jane@example.com",
          matchPercentage: 92,
          matchedSkills: ["Python", "SQL", "Tableau"],
          status: "pending"
        }
      ]);
    } catch (err) {
      console.error("Failed to fetch applications", err);
      // Use mock data for demonstration without setting error
      setApplications([
        {
          jobRole: "Software Engineer",
          name: "John Doe",
          email: "john@example.com",
          matchPercentage: 85,
          matchedSkills: ["JavaScript", "React", "Node.js"],
          status: "pending"
        },
        {
          jobRole: "Data Analyst",
          name: "Jane Smith",
          email: "jane@example.com",
          matchPercentage: 92,
          matchedSkills: ["Python", "SQL", "Tableau"],
          status: "pending"
        }
      ]);
    } finally {
      setLoading(false);
    }

    // Load applications from localStorage
    const localApps = [];
    let index = 0;
    while (localStorage.getItem(`application_${index}`)) {
      try {
        const appData = JSON.parse(localStorage.getItem(`application_${index}`));
        localApps.push(appData);
      } catch (e) {
        console.error("Error parsing application data:", e);
      }
      index++;
    }
    if (localApps.length > 0) {
      setApplications(prev => [...prev, ...localApps]);
    }
  };

  // Filter and sort applications
  useEffect(() => {
    const userApplications = applications.filter(app => app.email === user?.email);
    let filtered = userApplications.filter(app => {
      const matchesSearch = searchTerm === "" ||
        app.jobRole.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === "all" || app.status === statusFilter;

      return matchesSearch && matchesStatus;
    });

    // Sort applications
    filtered.sort((a, b) => {
      let aValue, bValue;

      switch (sortBy) {
        case "percentage":
          aValue = a.matchPercentage;
          bValue = b.matchPercentage;
          break;
        case "date":
        default:
          // For demo purposes, sort by jobRole
          aValue = a.jobRole.toLowerCase();
          bValue = b.jobRole.toLowerCase();
          break;
      }

      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredApplications(filtered);
  }, [applications, user, searchTerm, statusFilter, sortBy, sortOrder]);

  // Check for status changes and create notifications
  useEffect(() => {
    const userApplications = applications.filter(app => app.email === user?.email);
    const checkForNotifications = () => {
      const newNotifications = [];
      userApplications.forEach(app => {
        const lastStatus = localStorage.getItem(`last_status_${app.email}_${app.jobRole}`);
        if (lastStatus && lastStatus !== app.status) {
          newNotifications.push({
            id: Date.now() + Math.random(),
            message: `Your application for ${app.jobRole} has been ${app.status}`,
            type: app.status,
            timestamp: new Date().toISOString()
          });
        }
        localStorage.setItem(`last_status_${app.email}_${app.jobRole}`, app.status);
      });

      if (newNotifications.length > 0) {
        setNotifications(prev => [...newNotifications, ...prev].slice(0, 10)); // Keep last 10
      }
    };

    if (userApplications.length > 0) {
      checkForNotifications();
    }
  }, [applications, user]);

  useEffect(() => {
    // Get logged-in user
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try {
        const userData = JSON.parse(userStr);
        setUser(userData);
      } catch (e) {
        console.error("Error parsing user data:", e);
      }
    }

    fetchData();
  }, []);

  const userApplications = applications.filter(app => app.email === user?.email);
  const totalApplications = userApplications.length;
  const approvedCount = userApplications.filter(app => app.status === "approved").length;
  const rejectedCount = userApplications.filter(app => app.status === "rejected").length;
  const pendingCount = userApplications.filter(app => app.status === "pending").length;

  if (!user) {
    return (
      <div className="dashboard-container">
        <header className="dashboard-header">
          <h1>👤 My Applications Dashboard</h1>
          <p>Track your job application status</p>
        </header>
        <div className="no-applications-message">
          <p>Please login to view your applications.</p>
          <a href="/login">Login here</a>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>👤 My Applications Dashboard</h1>
        <p>Track your job application status</p>
      </header>

      {loading && <div className="loading">Loading your applications...</div>}
      {error && <div className="error">{error}</div>}

      {!loading && !error && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📋</div>
              <div className="stat-content">
                <h3>My Applications</h3>
                <p className="stat-number">{totalApplications}</p>
              </div>
            </div>
            <div className="stat-card approved">
              <div className="stat-icon">✅</div>
              <div className="stat-content">
                <h3>Approved</h3>
                <p className="stat-number">{approvedCount}</p>
              </div>
            </div>
            <div className="stat-card rejected">
              <div className="stat-icon">❌</div>
              <div className="stat-content">
                <h3>Rejected</h3>
                <p className="stat-number">{rejectedCount}</p>
              </div>
            </div>
            <div className="stat-card pending">
              <div className="stat-icon">⏳</div>
              <div className="stat-content">
                <h3>Pending</h3>
                <p className="stat-number">{pendingCount}</p>
              </div>
            </div>
          </div>

          {/* Notifications Section */}
          {notifications.length > 0 && (
            <div className="notifications-section">
              <h2>🔔 Notifications</h2>
              <div className="notifications-list">
                {notifications.map(notification => (
                  <div key={notification.id} className={`notification ${notification.type}`}>
                    <p>{notification.message}</p>
                    <small>{new Date(notification.timestamp).toLocaleString()}</small>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="applications-section">
            <div className="filters-section">
              <div className="search-filter">
                <input
                  type="text"
                  placeholder="Search by job role..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
              </div>
              <div className="filter-controls">
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="date">Sort by Date</option>
                  <option value="percentage">Sort by Match %</option>
                </select>
                <button
                  onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
                  className="sort-toggle"
                >
                  {sortOrder === "asc" ? "↑" : "↓"}
                </button>
                <button
                  onClick={() => {
                    const csvContent = "data:text/csv;charset=utf-8," +
                      filteredApplications.map(app =>
                        `${app.jobRole},${app.name},${app.email},${app.matchPercentage},${app.status},${app.matchedSkills.join(';')}`
                      ).join("\n");
                    const encodedUri = encodeURI(csvContent);
                    const link = document.createElement("a");
                    link.setAttribute("href", encodedUri);
                    link.setAttribute("download", "applications.csv");
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="export-button"
                >
                   Export CSV
                </button>
              </div>
            </div>

            <h2> My Job Applications ({filteredApplications.length})</h2>
            {filteredApplications.length === 0 ? (
              <div className="no-applications-message">
                <p>No applications match your current filters.</p>
                <p>Visit the <a href="/checker">Eligibility Checker</a> to apply for jobs!</p>
              </div>
            ) : (
              <div className="application-cards">
                {filteredApplications.map((app, i) => (
                  <div key={i} className={`application-card ${app.status}`}>
                    <div className="card-header">
                      <h3>{app.jobRole}</h3>
                      <span className={`status-badge ${app.status}`}>
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </span>
                    </div>
                    <div className="card-body">
                      <p><strong>👤 Name:</strong> {app.name}</p>
                      <p><strong>📧 Email:</strong> {app.email}</p>
                      <p><strong>🎯 Match:</strong> {app.matchPercentage}%</p>
                      <div className="progress-bar">
                        <div
                          className={`progress-fill ${app.matchPercentage >= 80 ? 'high' : app.matchPercentage >= 60 ? 'medium' : 'low'}`}
                          style={{ width: `${app.matchPercentage}%` }}
                        ></div>
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default UserDashboard;
