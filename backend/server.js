
import { execSync } from "child_process";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import estimateRoutes from "./routes/estimateRoutes.js";
import scenarioRoutes from "./routes/scenarioRoutes.js";

dotenv.config();

const resolveCommitSha = () => {
  if (process.env.RENDER_GIT_COMMIT) {
    return process.env.RENDER_GIT_COMMIT;
  }
  if (process.env.GIT_COMMIT) {
    return process.env.GIT_COMMIT;
  }
  try {
    return execSync("git rev-parse HEAD", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "unknown";
  }
};

const COMMIT_SHA = resolveCommitSha();
const ROLL_NO = process.env.ROLL_NO || "2500320100210";
const PROBLEM_NAME = process.env.PROBLEM_NAME || "Problem 2: CloudWise";

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
connectDB();

// Home Route
app.get("/", (req, res) => {
  res.send("CloudWise Backend is Running!");
});

// Health Check Route
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    roll_no: ROLL_NO,
    problem: PROBLEM_NAME,
    commit: COMMIT_SHA,
    database:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

// Test API Route
app.get("/api/test", (req, res) => {
  res.json({
    message: "CloudWise API is working successfully!",
  });
});

// Cost Estimation Route
app.use("/api/estimate", estimateRoutes);

// Scenario Routes
app.use("/api/scenarios", scenarioRoutes);

// Server Port
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`CloudWise Server running on port ${PORT}`);
});
