import React, { useEffect, useState } from "react";
import axios from "axios";
import API_BASE_URL from "../config";
import "./Dashboard.css";

const AdminDashboard = () => {
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [notifications, setNotifications] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    setError("");

    // Load applications from localStorage first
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

    try {
      const res = await axios.get(`${API_BASE_URL}/applications`);
      setApplications([...(res.data || []), ...localApps]);
    } catch (err) {
      console.error("Failed to fetch applications", err);
      setError("Failed to fetch applications. Make sure backend is running.");
      // Use mock data for demonstration plus localStorage data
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
        },
        ...localApps
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort applications
  useEffect(() => {
    let filtered = applications.filter(app => {
      const matchesSearch = searchTerm === "" ||
        app.jobRole.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.email.toLowerCase().includes(searchTerm.toLowerCase());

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
  }, [applications, searchTerm, statusFilter, sortBy, sortOrder]);

  // Check for status changes and create notifications
  useEffect(() => {
    const checkForNotifications = () => {
      const newNotifications = [];
      applications.forEach(app => {
        const lastStatus = localStorage.getItem(`last_status_${app.email}_${app.jobRole}`);
        if (lastStatus && lastStatus !== app.status) {
          newNotifications.push({
            id: Date.now() + Math.random(),
            message: `Application for ${app.jobRole} by ${app.name} has been ${app.status}`,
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

    if (applications.length > 0) {
      checkForNotifications();
    }
  }, [applications]);

  useEffect(() => {
    fetchData();
  }, []);

  const totalApplications = applications.length;
  const approvedCount = applications.filter(app => app.status === "approved").length;
  const rejectedCount = applications.filter(app => app.status === "rejected").length;
  const pendingCount = applications.filter(app => app.status === "pending").length;

  const updateApplicationStatus = async (app, newStatus) => {
    if (app._id) {
      // Database application
      try {
        await axios.put(`${API_BASE_URL}/applications/${app._id}`, { status: newStatus });
        setApplications(prev => prev.map(a =>
          a._id === app._id ? { ...a, status: newStatus } : a
        ));
      } catch (err) {
        console.error("Failed to update status:", err);
        setError("Failed to update application status.");
      }
    } else {
      // LocalStorage application
      try {
        // Find the localStorage index for this app
        let index = 0;
        let foundIndex = -1;
        while (localStorage.getItem(`application_${index}`)) {
          const storedApp = JSON.parse(localStorage.getItem(`application_${index}`));
          if (storedApp.email === app.email && storedApp.jobRole === app.jobRole) {
            foundIndex = index;
            break;
          }
          index++;
        }

        if (foundIndex !== -1) {
          // Update localStorage
          const updatedApp = { ...app, status: newStatus };
          localStorage.setItem(`application_${foundIndex}`, JSON.stringify(updatedApp));

          // Update state
          setApplications(prev => prev.map(a =>
            a.email === app.email && a.jobRole === app.jobRole ? updatedApp : a
          ));
        }
      } catch (err) {
        console.error("Failed to update localStorage status:", err);
        setError("Failed to update application status.");
      }
    }
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>👑 Admin Dashboard</h1>
        <p>Manage all job applications</p>
      </header>

      {loading && <div className="loading">Loading applications...</div>}
      {error && <div className="error">{error}</div>}

      {!loading && !error && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📋</div>
              <div className="stat-content">
                <h3>Total Applications</h3>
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
                  placeholder="Search by job role, name or email..."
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
                  📥 Export CSV
                </button>
              </div>
            </div>

            <h2>📝 All Job Applications ({filteredApplications.length})</h2>
            {filteredApplications.length === 0 ? (
              <div className="no-applications-message">
                <p>No applications match your current filters.</p>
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

                      {app.status === "pending" && (
                        <div className="action-buttons">
                          <button
                            className="approve-btn"
                            onClick={() => updateApplicationStatus(app, "approved")}
                          >
                            ✅ Approve
                          </button>
                          <button
                            className="reject-btn"
                            onClick={() => updateApplicationStatus(app, "rejected")}
                          >
                            ❌ Reject
                          </button>
                        </div>
                      )}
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

export default AdminDashboard;
