
import mongoose from "mongoose";

const scenarioSchema = new mongoose.Schema(
  {
    scenarioName: {
      type: String,
      required: true,
    },

    workload: {
      users: Number,
      peakReqPerSec: Number,
      storageGB: Number,
      dataOutGB: Number,
    },

    recommendation: {
      serviceModel: String,
      reason: String,
      estimatedMonthlyCost: Number,
      deploymentModel: String,
      deploymentReason: String,
    },

    estimates: [
      {
        model: String,
        computeCost: Number,
        storageCost: Number,
        transferCost: Number,
        totalMonthlyCost: Number,
      },
    ],

    elasticity: {
      fixedPeakInstances: Number,
      averageInstances: Number,
      fixedPeakMonthlyCost: Number,
      autoScalingMonthlyCost: Number,
      scalingSavings: Number,
      scalingSavingsPercentage: Number,
      overProvisioningWastePercentage: Number,
      peakRequestsPerSecond: Number,
      averageRequestsPerSecond: Number,
    },
  },
  {
    timestamps: true,
  }
);

const Scenario = mongoose.model("Scenario", scenarioSchema);

export default Scenario;
