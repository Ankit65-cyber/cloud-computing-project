
import express from "express";

const router = express.Router();

const HOURS_PER_MONTH = 720;
const TARGET_UTILIZATION = 0.70;

const vmTypes = [
  { name: "Small", price: 4, capacity: 100 },
  { name: "Medium", price: 8, capacity: 200 },
  { name: "Large", price: 16, capacity: 400 },
];

const getVMCount = (requestsPerSecond, capacity) => {
  return Math.max(
    1,
    Math.ceil(requestsPerSecond / (capacity * TARGET_UTILIZATION))
  );
};

router.post("/", (req, res) => {
  try {
    const {
      users = 100,
      peakReqPerSec = 100,
      storageGB = 100,
      dataOutGB = 100,
      osLevelControl = false,
      campusDataRequired = false,
    } = req.body;

    // INPUT VALIDATION
    if (
      !Number.isFinite(users) ||
      !Number.isFinite(peakReqPerSec) ||
      !Number.isFinite(storageGB) ||
      !Number.isFinite(dataOutGB) ||
      users < 1 ||
      peakReqPerSec < 0 ||
      storageGB < 0 ||
      dataOutGB < 0
    ) {
      return res.status(400).json({
        message: "Please enter valid workload values.",
      });
    }

    // STORAGE AND DATA TRANSFER COST
    const storageCost = storageGB * 2;
    const transferCost = dataOutGB * 5;

    // ON-DEMAND IAAS
    const onDemandVM =
      vmTypes.find(
        (vm) =>
          peakReqPerSec <= vm.capacity * TARGET_UTILIZATION
      ) || vmTypes[2];

    const onDemandInstances = getVMCount(
      peakReqPerSec,
      onDemandVM.capacity
    );

    const onDemandCompute =
      onDemandInstances * onDemandVM.price * HOURS_PER_MONTH;

    const onDemandTotal =
      onDemandCompute + storageCost + transferCost;

    // RESERVED IAAS
    const reservedCompute = onDemandCompute * 0.60;

    const reservedTotal =
      reservedCompute + storageCost + transferCost;

    // PAAS
    const paasInstances = getVMCount(peakReqPerSec, 150);

    const paasCompute =
      paasInstances * 6 * HOURS_PER_MONTH;

    const paasTotal =
      paasCompute + storageCost + transferCost;

    // SAAS
    const saasTotal = users * 150;

    // ON-PREMISE
    const onPremiseCompute = 240000 / 36 + 3000;

    const onPremiseTotal =
      onPremiseCompute + storageCost + transferCost;

    // COST ESTIMATES
    const estimates = [
      {
        model: "On-Demand IaaS",
        computeCost: onDemandCompute,
        storageCost,
        transferCost,
        totalMonthlyCost: onDemandTotal,
      },
      {
        model: "Reserved IaaS",
        computeCost: reservedCompute,
        storageCost,
        transferCost,
        totalMonthlyCost: reservedTotal,
      },
      {
        model: "PaaS",
        computeCost: paasCompute,
        storageCost,
        transferCost,
        totalMonthlyCost: paasTotal,
      },
      {
        model: "SaaS",
        computeCost: saasTotal,
        storageCost: 0,
        transferCost: 0,
        totalMonthlyCost: saasTotal,
      },
      {
        model: "On-Premise",
        computeCost: onPremiseCompute,
        storageCost,
        transferCost,
        totalMonthlyCost: onPremiseTotal,
      },
    ];

    // SERVICE MODEL RECOMMENDATION
    const recommendedOption = estimates.reduce((lowest, current) => {
      return current.totalMonthlyCost < lowest.totalMonthlyCost
        ? current
        : lowest;
    });

    const recommendedModel = recommendedOption.model;

    const recommendationReason =
      `${recommendedModel} is recommended because it has the lowest ` +
      `estimated monthly cost of ₹${recommendedOption.totalMonthlyCost.toFixed(2)} ` +
      `for the provided workload.`;

    // DEPLOYMENT MODEL RECOMMENDATION
    let deploymentModel = "Public Cloud";
    let deploymentReason = "";

    if (campusDataRequired && osLevelControl) {
      deploymentModel = "Hybrid Cloud";
      deploymentReason =
        "Hybrid Cloud is recommended because campus data needs local protection and OS-level control is required.";
    } else if (campusDataRequired) {
      deploymentModel = "Private Cloud";
      deploymentReason =
        "Private Cloud is recommended because campus data must remain within a controlled environment.";
    } else if (osLevelControl) {
      deploymentModel = "Private Cloud";
      deploymentReason =
        "Private Cloud is recommended because OS-level control is required.";
    } else {
      deploymentModel = "Public Cloud";
      deploymentReason =
        "Public Cloud is recommended because it provides scalability, flexibility, and lower infrastructure management.";
    }

    // ELASTICITY SIMULATOR
    const fixedPeakInstances = getVMCount(
      peakReqPerSec,
      onDemandVM.capacity
    );

    // Simulated average workload is 40% of peak workload
    const averageReqPerSec = peakReqPerSec * 0.40;

    const averageInstances = getVMCount(
      averageReqPerSec,
      onDemandVM.capacity
    );

    const fixedPeakMonthlyCost =
      fixedPeakInstances * onDemandVM.price * HOURS_PER_MONTH;

    const autoScalingMonthlyCost =
      averageInstances * onDemandVM.price * HOURS_PER_MONTH;

    const scalingSavings =
      fixedPeakMonthlyCost - autoScalingMonthlyCost;

    const scalingSavingsPercentage =
      fixedPeakMonthlyCost > 0
        ? (scalingSavings / fixedPeakMonthlyCost) * 100
        : 0;

    const overProvisioningWastePercentage =
      fixedPeakInstances > 0
        ? ((fixedPeakInstances - averageInstances) /
            fixedPeakInstances) *
          100
        : 0;

    const elasticity = {
      fixedPeakInstances,
      averageInstances,
      fixedPeakMonthlyCost,
      autoScalingMonthlyCost,
      scalingSavings,
      scalingSavingsPercentage,
      overProvisioningWastePercentage,
      peakRequestsPerSecond: peakReqPerSec,
      averageRequestsPerSecond: averageReqPerSec,
    };

    // FINAL RESPONSE
    res.status(200).json({
      message: "CloudWise cost estimation successful!",

      workload: {
        users,
        peakReqPerSec,
        storageGB,
        dataOutGB,
      },

      recommendation: {
        serviceModel: recommendedModel,
        reason: recommendationReason,
        estimatedMonthlyCost: recommendedOption.totalMonthlyCost,
        deploymentModel,
        deploymentReason,
      },

      estimates,

      elasticity,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error calculating cloud cost.",
      error: error.message,
    });
  }
});

export default router;
