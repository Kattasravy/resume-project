import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import authRoutes from "./routes/auth.js";
import checkerRoutes from "./routes/checker.js";
import adminRoutes from "./routes/admin.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import matchRoutes from "./routes/matchRoutes.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/auth", authRoutes);
app.use("/checker", checkerRoutes);
app.use("/admin", adminRoutes);
app.use("/applications", applicationRoutes);
app.use("/match", matchRoutes);

// Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/resumeMatcher", {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log("MongoDB connected"))
.catch(err => console.log("MongoDB connection error:", err));

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
