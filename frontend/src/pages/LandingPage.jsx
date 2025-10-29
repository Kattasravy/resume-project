import React from "react";
import { useNavigate } from "react-router-dom";
import "./LandingPage.css";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-container">
      <div className="overlay">
        <div className="content">
          <h1>Welcome to Job Portal</h1>
          <p>
            Upload your resume and job description to check your eligibility and skill match.
          </p>
          <button className="get-started-btn" onClick={() => navigate("/checker")}>
            Get Started
          </button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
