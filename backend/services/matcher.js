import fs from "fs";
import path from "path";
import * as pdf from "pdf-parse";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const skillsPath = path.join(__dirname, "../data/skills_list.json");
const skills = JSON.parse(fs.readFileSync(skillsPath, "utf8")).skills;

// Extract text from PDF
export const extractTextFromPDF = async (pdfBuffer) => {
  const data = await pdf(pdfBuffer);
  return data.text;
};

// Compare resume and JD skills
export const matchSkills = (resumeText, jobDesc) => {
  const lowerResume = resumeText.toLowerCase();
  const lowerJD = jobDesc.toLowerCase();

  const matchedSkills = skills.filter(
    (skill) =>
      lowerResume.includes(skill.toLowerCase()) &&
      lowerJD.includes(skill.toLowerCase())
  );

  const matchPercentage = (matchedSkills.length / skills.length) * 100;

  if (matchPercentage >= 40) {
    return `✅ Eligible — ${matchedSkills.length} skill(s) matched: ${matchedSkills.join(", ")}`;
  } else {
    return `❌ Not Eligible — Only ${matchedSkills.length} skill(s) matched: ${matchedSkills.join(", ")}`;
  }
};
