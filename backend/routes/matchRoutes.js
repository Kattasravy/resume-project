import express from "express";
import multer from "multer";
import { matchSkills } from "../services/matcher.js";
import { parsePDFToText } from "../services/parser.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/", upload.single("resume"), async (req, res) => {
  try {
    const { jdText = "", role = "" } = req.body;

    if (!req.file)
      return res.status(400).json({ message: "Resume file is required" });

    const resumeText = await parsePDFToText(req.file.buffer);
    const result = await matchSkills(resumeText, jdText, role);

    res.json(result);
  } catch (error) {
    console.error("Error in /api/match:", error);
    res
      .status(500)
      .json({ message: "Error matching skills", error: error.message });
  }
});

export default router;
