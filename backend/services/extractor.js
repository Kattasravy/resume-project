import fs from "fs";
import path from "path";

const skillsListPath = path.resolve("data/skills_list.json");
const skillsData = JSON.parse(fs.readFileSync(skillsListPath, "utf8"));

export function extractSkills(text, role = "") {
  const foundSkills = [];
  const lowerText = text.toLowerCase();

  let skillsToCheck = [];

  // If a specific role is provided and exists in JSON
  if (role && skillsData[role]) {
    skillsToCheck = skillsData[role];
  } else {
    // If no role or invalid role, combine all skills
    Object.values(skillsData).forEach((skills) => {
      skillsToCheck.push(...skills);
    });
  }

  skillsToCheck.forEach((skill) => {
    if (lowerText.includes(skill.toLowerCase())) {
      foundSkills.push(skill);
    }
  });

  return [...new Set(foundSkills)];
}
