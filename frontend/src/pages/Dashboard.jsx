// import React from "react";
// import { Link } from "react-router-dom";
// import "./Navbar.css";

// const Navbar = ({ role, setRole }) => {
//   return (
//     <nav className="navbar">
//       <div className="navbar-brand">
//         <Link to="/">Job Portal</Link>
//       </div>

//       <ul className="navbar-links">
//         <li><Link to="/">Home</Link></li>
//         <li><Link to="/login">Login</Link></li>
//         <li><Link to="/signup">Signup</Link></li>
//         <li><Link to="/checker">Checker</Link></li>
//         {role === "admin" && <li><Link to="/dashboard">Dashboard</Link></li>}
//       </ul>

//       {/* Optional: Only show role selector if setRole is passed */}
//       {setRole && (
//         <div className="navbar-role">
//           <label htmlFor="role-select">Role: </label>
//           <select
//             id="role-select"
//             value={role}
//             onChange={(e) => setRole(e.target.value)}
//           >
//             <option value="user">User</option>
//             <option value="admin">Admin</option>
//           </select>
//         </div>
//       )}
//     </nav>
//   );
// };

// export default Navbar;
import React, { useEffect, useState } from "react";
import axios from "axios";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import API_BASE_URL from "../config";
import "./Dashboard.css";

// Modal Component for Detailed View
const ApplicationModal = ({ application, onClose, onUpdateStatus }) => {
  if (!application) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📋 Application Details</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="detail-row">
            <strong>👤 Name:</strong> {application.name}
          </div>
          <div className="detail-row">
            <strong>📧 Email:</strong> {application.email}
          </div>
          <div className="detail-row">
            <strong>💼 Job Role:</strong> {application.jobRole}
          </div>
          <div className="detail-row">
            <strong>🎯 Match Percentage:</strong> {application.matchPercentage}%
          </div>
          <div className="detail-row">
            <strong>📊 Status:</strong>
            <span className={`status-badge ${application.status}`}>
              {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
            </span>
          </div>
          <div className="detail-row">
            <strong>🛠️ Matched Skills:</strong>
            <div className="skills-list">
              {application.matchedSkills.map((skill, idx) => (
                <span key={idx} className="skill-item">{skill}</span>
              ))}
            </div>
          </div>
          {application.resumeLink && (
            <div className="detail-row">
              <strong>📄 Resume:</strong>
              <a href={application.resumeLink} target="_blank" rel="noopener noreferrer" className="resume-link">
                View Resume
              </a>
            </div>
          )}
          {application.applicationDate && (
            <div className="detail-row">
              <strong>📅 Applied On:</strong> {new Date(application.applicationDate).toLocaleDateString()}
            </div>
          )}
          {application.status === "pending" && (
            <div className="modal-actions">
              <button
                className="approve-btn"
                onClick={() => onUpdateStatus(application.email, application.jobRole, "approved")}
              >
                ✅ Approve
              </button>
              <button
                className="reject-btn"
                onClick={() => onUpdateStatus(application.email, application.jobRole, "rejected")}
              >
                ❌ Reject
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [expandedSkills, setExpandedSkills] = useState({});
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const fetchApplications = async () => {
      setIsLoading(true);
      setError("");
      try {
        const res = await axios.get(`${API_BASE_URL}/api/applications`);
        setApplications(res.data || []);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch applications. Make sure backend is running.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplications();

    // Load theme from localStorage
    const savedTheme = localStorage.getItem("theme") || "light";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  // Filter and search applications
  useEffect(() => {
    let filtered = applications.filter(app => {
      const matchesSearch = searchTerm === "" ||
        app.jobRole.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === "all" || app.status === statusFilter;

      return matchesSearch && matchesStatus;
    });

    setFilteredApplications(filtered);
  }, [applications, searchTerm, statusFilter]);

  const totalApplications = applications.length;
  const pendingCount = applications.filter(app => app.status === "pending").length;
  const approvedCount = applications.filter(app => app.status === "approved").length;
  const rejectedCount = applications.filter(app => app.status === "rejected").length;

  const updateApplicationStatus = async (email, jobRole, newStatus) => {
    try {
      await axios.put(`${API_BASE_URL}/api/applications/${email}/${jobRole}`, { status: newStatus });
      setApplications(prev => prev.map(app =>
        app.email === email && app.jobRole === jobRole ? { ...app, status: newStatus } : app
      ));
      // Close modal if open
      setSelectedApplication(null);
    } catch (err) {
      console.error("Failed to update status:", err);
      setError("Failed to update application status.");
    }
  };

  const toggleSkillsExpansion = (index) => {
    setExpandedSkills(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  return (
    <div className="dashboard-container">
      {/* Theme Toggle Button */}
      <button className="theme-toggle" onClick={toggleTheme}>
        {theme === "light" ? "🌙" : "☀️"}
      </button>

      <header className="dashboard-header">
        <h1>👑 Admin Dashboard</h1>
        <p>Review and manage job applications</p>
      </header>

      {isLoading && <div className="loading">Loading applications...</div>}
      {error && <div className="error">{error}</div>}

      {!isLoading && !error && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📋</div>
              <div className="stat-content">
                <h3>Total Applications</h3>
                <p className="stat-number">{totalApplications}</p>
              </div>
            </div>
            <div className="stat-card pending">
              <div className="stat-icon">⏳</div>
              <div className="stat-content">
                <h3>Pending</h3>
                <p className="stat-number">{pendingCount}</p>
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
          </div>

          {/* Charts Section */}
          <div className="charts-section">
            <h2>📊 Application Trends</h2>
            <div className="charts-grid">
              <div className="chart-container">
                <h3>Status Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Pending', value: pendingCount, color: '#ff9800' },
                        { name: 'Approved', value: approvedCount, color: '#4caf50' },
                        { name: 'Rejected', value: rejectedCount, color: '#f44336' }
                      ]}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {[
                        { name: 'Pending', value: pendingCount, color: '#ff9800' },
                        { name: 'Approved', value: approvedCount, color: '#4caf50' },
                        { name: 'Rejected', value: rejectedCount, color: '#f44336' }
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-container">
                <h3>Applications by Status</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={[
                    { name: 'Pending', count: pendingCount },
                    { name: 'Approved', count: approvedCount },
                    { name: 'Rejected', count: rejectedCount }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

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

          {filteredApplications.length === 0 ? (
            <div className="no-applications-message">
              <p>No applications match your current filters.</p>
            </div>
          ) : (
            <div className="applications-section">
              <h2>📝 Job Applications ({filteredApplications.length})</h2>
              <div className="application-cards">
                {filteredApplications.map((app, i) => (
                  <div
                    key={i}
                    className={`application-card ${app.status} animate-card`}
                    onClick={() => setSelectedApplication(app)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="card-header">
                      <h3>{app.jobRole}</h3>
                      <span className={`status-badge ${app.status}`}>
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </span>
                    </div>
                    <div className="card-body">
                      <p><strong>👤 Name:</strong> {app.name}</p>
                      <p><strong>📧 Email:</strong> {app.email}</p>
                      {app.applicationDate && (
                        <p><strong>📅 Applied:</strong> {new Date(app.applicationDate).toLocaleDateString()}</p>
                      )}
                      <p><strong>🎯 Match:</strong> {app.matchPercentage}%</p>
                      <div className="progress-bar">
                        <div
                          className={`progress-fill ${app.matchPercentage >= 80 ? 'high' : app.matchPercentage >= 60 ? 'medium' : 'low'}`}
                          style={{ width: `${app.matchPercentage}%` }}
                        ></div>
                      </div>
                      <div className="skills-section">
                        <div className="skills-header">
                          <strong>🛠️ Skills:</strong>
                          {app.matchedSkills.length > 3 && (
                            <button
                              className="expand-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleSkillsExpansion(i);
                              }}
                            >
                              {expandedSkills[i] ? '🔽' : '▶️'}
                            </button>
                          )}
                        </div>
                        <div className={`skills-tags ${expandedSkills[i] ? 'expanded' : ''}`}>
                          {app.matchedSkills.slice(0, expandedSkills[i] ? app.matchedSkills.length : 3).map((skill, idx) => (
                            <span key={idx} className="skill-tag">{skill}</span>
                          ))}
                          {!expandedSkills[i] && app.matchedSkills.length > 3 && (
                            <span className="skill-tag more">+{app.matchedSkills.length - 3} more</span>
                          )}
                        </div>
                      </div>
                      {app.resumeLink && (
                        <p><strong>📄 Resume:</strong> <a href={app.resumeLink} target="_blank" rel="noopener noreferrer" className="resume-link">View</a></p>
                      )}
                      {app.status === "pending" && (
                        <div className="action-buttons">
                          <button
                            className="approve-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateApplicationStatus(app.email, app.jobRole, "approved");
                            }}
                          >
                            ✅ Approve
                          </button>
                          <button
                            className="reject-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateApplicationStatus(app.email, app.jobRole, "rejected");
                            }}
                          >
                            ❌ Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal for detailed view */}
      <ApplicationModal
        application={selectedApplication}
        onClose={() => setSelectedApplication(null)}
        onUpdateStatus={updateApplicationStatus}
      />
    </div>
  );
};

export default Dashboard;
