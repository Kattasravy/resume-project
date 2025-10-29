import express from "express";
import Application from "../models/Application.js";
import requireAuth from "../middlewares/auth.js";

const router = express.Router();

// Get all applications
router.get("/", async (req, res) => {
  try {
    const applications = await Application.find().sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: "Error fetching applications" });
  }
});

// Create new application
router.post("/", requireAuth, async (req, res) => {
  try {
    const { name, email, jobRole, matchPercentage, matchedSkills } = req.body;
    const newApplication = new Application({
      name,
      email,
      jobRole,
      matchPercentage,
      matchedSkills,
      status: "pending"
    });
    await newApplication.save();
    res.status(201).json(newApplication);
  } catch (error) {
    res.status(500).json({ message: "Error creating application" });
  }
});

// Update application status
router.put("/:id", async (req, res) => {
  try {
    const { status } = req.body;
    const updatedApplication = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!updatedApplication) {
      return res.status(404).json({ message: "Application not found" });
    }
    res.json(updatedApplication);
  } catch (error) {
    res.status(500).json({ message: "Error updating application status" });
  }
});

export default router;
