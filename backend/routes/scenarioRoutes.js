
import express from "express";
import Scenario from "../models/Scenario.js";

const router = express.Router();

// SAVE NEW SCENARIO
router.post("/", async (req, res) => {
  try {
    const {
      scenarioName,
      workload,
      recommendation,
      estimates,
      elasticity,
    } = req.body;

    if (!scenarioName || !workload || !recommendation) {
      return res.status(400).json({
        success: false,
        message: "Please provide scenario details.",
      });
    }

    const newScenario = new Scenario({
      scenarioName,
      workload,
      recommendation,
      estimates,
      elasticity,
    });

    await newScenario.save();

    res.status(201).json({
      success: true,
      message: "Scenario saved successfully!",
      scenario: newScenario,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// GET ALL SAVED SCENARIOS
router.get("/", async (req, res) => {
  try {
    const scenarios = await Scenario.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      scenarios,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// DELETE SCENARIO
router.delete("/:id", async (req, res) => {
  try {
    const deletedScenario = await Scenario.findByIdAndDelete(
      req.params.id
    );

    if (!deletedScenario) {
      return res.status(404).json({
        success: false,
        message: "Scenario not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Scenario deleted successfully!",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
