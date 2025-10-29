import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import * as pdfParse from "pdf-parse";

const router = express.Router();

// Create uploads directory if not exists
const uploadDir = path.join(process.cwd(), "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

// Configure multer
const upload = multer({ dest: uploadDir });

// Load skills data
const skillsPath = path.join(process.cwd(), "data", "skills_list.json");
let skillsData = {};
try {
  skillsData = JSON.parse(fs.readFileSync(skillsPath, "utf-8"));
} catch (err) {
  console.error(`Failed to load skills_list.json at ${skillsPath}:`, err);
}

// Escape regex special characters for safe search
function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Simple edit distance function
function editDistance(a, b) {
  const matrix = [];
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

router.post("/", upload.single("resume"), async (req, res) => {
  try {
    const { jobRole, jobDesc } = req.body;

    if (!jobRole) return res.status(400).json({ message: "Job role is required" });
    if (!req.file) return res.status(400).json({ message: "Resume file is required" });

    // Check PDF file
    if (path.extname(req.file.originalname || "").toLowerCase() !== ".pdf") {
      await fs.promises.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ message: "Only PDF resumes are supported" });
    }

    // Find the job role case-insensitively or with fuzzy matching
    let matchedRole = Object.keys(skillsData).find(role => role.toLowerCase() === jobRole.toLowerCase());
    if (!matchedRole) {
      // Fuzzy matching for typos
      const roles = Object.keys(skillsData);
      const distances = roles.map(role => ({
        role,
        distance: editDistance(role.toLowerCase(), jobRole.toLowerCase())
      }));
      const minDistance = Math.min(...distances.map(d => d.distance));
      if (minDistance <= 2) { // Allow up to 2 edits (e.g., "Enginner" -> "Engineer")
        matchedRole = distances.find(d => d.distance === minDistance).role;
      }
    }
    if (!matchedRole) {
      return res.status(400).json({ message: "Job role not found in skills database" });
    }

    // Read and parse PDF
    const pdfBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdfParse(pdfBuffer);
    const resumeText = (pdfData.text || "").toLowerCase();

    // Get skills for role
    let roleSkills = skillsData[matchedRole].map(s => (s || "").toLowerCase());

    // Include optional job description skills
    if (jobDesc) {
      const descSkills = jobDesc.toLowerCase().split(/\W+/).filter(Boolean);
      roleSkills = [...new Set([...roleSkills, ...descSkills])];
    }

    // Match skills
    const matchedSkills = roleSkills.filter((skill) => {
      if (!skill) return false;
      try {
        const re = new RegExp("\\b" + escapeRegex(skill) + "\\b", "i");
        return re.test(resumeText);
      } catch {
        return resumeText.includes(skill);
      }
    });

    const missingSkills = roleSkills.filter(skill => !matchedSkills.includes(skill));

    // Calculate match percentage
    const matchPercentage = roleSkills.length > 0
      ? Math.round((matchedSkills.length / roleSkills.length) * 100)
      : 0;

    res.json({ matchedSkills, missingSkills, matchPercentage });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error checking eligibility." });
  } finally {
    // Clean up uploaded file
    if (req.file && req.file.path) {
      await fs.promises.unlink(req.file.path).catch(() => {});
    }
  }
});

export default router;
