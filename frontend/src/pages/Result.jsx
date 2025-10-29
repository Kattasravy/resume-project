// // src/pages/Result/ResultPage.jsx
// import React from "react";
// import { Pie } from "react-chartjs-2";
// import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
// import { useLocation, useNavigate } from "react-router-dom";

// ChartJS.register(ArcElement, Tooltip, Legend);

// const ResultPage = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { matchPercentage, eligibilityMessage } = location.state || {};

//   if (!matchPercentage) {
//     return (
//       <div style={{ padding: "2rem" }}>
//         <h2>No result data found</h2>
//         <button onClick={() => navigate(-1)}>Go Back</button>
//       </div>
//     );
//   }

//   const data = {
//     labels: ["Matched", "Remaining"],
//     datasets: [
//       {
//         label: "Match Percentage",
//         data: [matchPercentage, 100 - matchPercentage],
//         backgroundColor: ["#4caf50", "#e0e0e0"],
//         borderWidth: 1,
//       },
//     ],
//   };

//   return (
//     <div style={{ padding: "2rem" }}>
//       <h2>Eligibility Result</h2>
//       <p>
//         <strong>{eligibilityMessage}</strong>
//       </p>
//       <p>Match Percentage: {matchPercentage}%</p>
//       <div style={{ width: "300px", margin: "2rem 0" }}>
//         <Pie data={data} />
//       </div>
//     </div>
//   );
// };

// export default ResultPage;
// import React from "react";
// import axios from "axios";

// const Result = ({ result }) => {
//   const handleApply = async () => {
//     try {
//       await axios.post("http://localhost:5000/api/applications", {
//         name: result.name,
//         email: result.email,
//         jobRole: result.jobRole,
//         matchPercentage: result.matchPercentage,
//         matchedSkills: result.matchedSkills,
//       });

//       alert("✅ Application submitted successfully!");
//     } catch (err) {
//       console.error(err);
//       alert("❌ Failed to submit application");
//     }
//   };

//   return (
//     <div className="result-container">
//       <h2>Eligible ✅</h2>
//       <p>Match Percentage: {result.matchPercentage}%</p>
//       <button onClick={handleApply} className="apply-btn">
//         Apply to Job
//       </button>
//     </div>
//   );
// };

// export default Result;
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import "./Result.css";

const Result = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { percentage = 0, eligibility = "Not Checked" } = location.state || {};

  const COLORS = ["#4CAF50", "#E0E0E0"];

  const data = [
    { name: "Matched", value: percentage },
    { name: "Remaining", value: 100 - percentage },
  ];

  return (
    <div className="result-container">
      <h2>Job Eligibility Result</h2>

      <div className="result-card">
        <h3>{eligibility}</h3>
        <p>Match Percentage: {percentage}%</p>

        <PieChart width={220} height={220}>
          <Pie
            data={data}
            dataKey="value"
            outerRadius={85}
            innerRadius={45}
            startAngle={90}
            endAngle={-270}
          >
            {data.map((entry, index) => (
              <Cell key={index} fill={COLORS[index]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>

        <button className="back-btn" onClick={() => navigate("/checker")}>
          ← Back to Checker
        </button>
      </div>
    </div>
  );
};

export default Result;
