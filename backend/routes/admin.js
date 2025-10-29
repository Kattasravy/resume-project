import express from "express";
import User from "../models/User.js"; // import User model

const router = express.Router();

// Get all users and their eligibility (Admin only)
router.get("/", async (req, res) => {
  try {
    // Fetch all users from DB
    const users = await User.find({}, { password: 0 }); // exclude passwords
    res.json({ users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

// Optionally, you can add a route to get a single user by ID
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id, { password: 0 });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch user" });
  }
});

export default router;
