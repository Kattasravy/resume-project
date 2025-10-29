import React from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      <div className="home-hero">
        <h1>Find Your Dream Job with Smart Matching</h1>
        <p>
          Upload your resume and let our AI-powered system match you with the perfect job opportunities.
          Get detailed skill analysis and personalized recommendations.
        </p>
        <div className="home-cta">
          <button className="cta-button primary" onClick={() => navigate("/checker")}>
            🚀 Start Checking Eligibility
          </button>
          <button className="cta-button secondary" onClick={() => navigate("/signup")}>
            📝 Create Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;
