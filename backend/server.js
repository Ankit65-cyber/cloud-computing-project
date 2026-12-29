
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import estimateRoutes from "./routes/estimateRoutes.js";
import scenarioRoutes from "./routes/scenarioRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
connectDB();

// Home Route
app.get("/", (req, res) => {
  res.send("CloudWise Backend is Running!");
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
