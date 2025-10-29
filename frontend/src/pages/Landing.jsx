// import React from "react";
// import { Link } from "react-router-dom";
// import "./Landing.css";

// const Landing = () => {
//   return (
//     <div className="landing-container">
//       <h1>Welcome to Job Portal</h1>
//       <p>Upload your resume and job description to check your eligibility and skill match.</p>
//       <div className="auth-links">
//         <Link to="/login" className="auth-button">Login</Link>
//         <Link to="/signup" className="auth-button">Sign Up</Link>
//       </div>
//       <Link to="/checker" className="start-button">Get Started</Link>
//     </div>
//   );
// };

// export default Landing;
// ...existing code...
import React from "react";
import { Link } from "react-router-dom";
import "./Landing.css";

const Landing = () => {
  return (
    <div className="landing-container">
      <h1>Welcome to Job Portal</h1>
      <p>Upload your resume and job description to check your eligibility and skill match.</p>
      <Link to="/checker" className="start-button">Get Started</Link>
    </div>
  );
};

export default Landing;
// ...existing code...