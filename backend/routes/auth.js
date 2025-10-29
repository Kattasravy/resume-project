import express from "express";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

const router = express.Router();

// Signup
router.post("/signup", async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: role || "user",
    });

    await newUser.save();

    res.json({ message: "Signup successful", user: { name, email, role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Signup failed" });
  }
});

// Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

    res.json({ message: "Login successful", user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Login failed" });
  }
});

// Get user profile by ID (differentiated by role)
router.get("/profile/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id, { password: 0 }); // exclude password
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.role === "user") {
      // User profile: basic info
      res.json({
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        address: user.address,
        skills: user.skills,
        eligibilityScore: user.eligibilityScore
      });
    } else if (user.role === "admin") {
      // Admin profile: extended info including total users
      const totalUsers = await User.countDocuments();
      res.json({
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        address: user.address,
        role: user.role,
        totalUsers
      });
    } else {
      res.status(400).json({ message: "Invalid role" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch profile" });
  }
});

// Update user profile by ID
router.put("/profile/:id", async (req, res) => {
  try {
    const { skills } = req.body; // Only allow updating skills for now

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Only allow users to update their own profile (basic auth check, can be improved with JWT)
    // For now, assuming the frontend sends the correct ID

    if (user.role === "user") {
      // Update skills if provided
      if (skills !== undefined) {
        user.skills = skills;
      }
      await user.save();
      res.json({ message: "Profile updated successfully", user: { name: user.name, email: user.email, skills: user.skills, eligibilityScore: user.eligibilityScore } });
    } else {
      res.status(403).json({ message: "Admins cannot update profile via this endpoint" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update profile" });
  }
});

export default router;
