import { useState, useEffect } from "react";
import axios from "axios";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import "./App.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

function App() {
  const [users, setUsers] = useState(100);
  const [peakReqPerSec, setPeakReqPerSec] = useState(100);
  const [storageGB, setStorageGB] = useState(100);
  const [dataOutGB, setDataOutGB] = useState(100);

  const [osLevelControl, setOsLevelControl] = useState(false);
  const [campusDataRequired, setCampusDataRequired] = useState(false);

  const [estimates, setEstimates] = useState([]);
  const [recommendation, setRecommendation] = useState(null);
  const [elasticity, setElasticity] = useState(null);

  const [scenarioName, setScenarioName] = useState("");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [savedScenarios, setSavedScenarios] = useState([]);
  const [scenariosLoading, setScenariosLoading] = useState(false);
  const [scenariosError, setScenariosError] = useState("");

  // DARK MODE
  const [darkMode, setDarkMode] = useState(false);

  // LOAD SAVED SCENARIOS
  const loadSavedScenarios = async () => {
    try {
      setScenariosLoading(true);
      setScenariosError("");

      const response = await axios.get(
        `${API_BASE_URL}/api/scenarios`
      );

      setSavedScenarios(response.data.scenarios || []);
    } catch (err) {
      setScenariosError(
        err.response?.data?.message ||
          "Could not load saved scenarios. Please check the backend."
      );
    } finally {
      setScenariosLoading(false);
    }
  };

  // DELETE SAVED SCENARIO
  const deleteScenario = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this scenario?"
    );

    if (!confirmDelete) return;

    try {
      setScenariosError("");

      await axios.delete(
        `${API_BASE_URL}/api/scenarios/${id}`
      );

      setSuccess("Scenario deleted successfully!");

      await loadSavedScenarios();
    } catch (err) {
      setScenariosError(
        err.response?.data?.message ||
          "Failed to delete scenario. Please check the backend."
      );
    }
  };

  // LOAD SCENARIOS WHEN PAGE OPENS
  useEffect(() => {
    loadSavedScenarios();
  }, []);

  // CALCULATE CLOUD COST
  const calculateCost = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await axios.post(
        `${API_BASE_URL}/api/estimate`,
        {
          users: Number(users),
          peakReqPerSec: Number(peakReqPerSec),
          storageGB: Number(storageGB),
          dataOutGB: Number(dataOutGB),
          osLevelControl,
          campusDataRequired,
        }
      );

      setEstimates(response.data.estimates);
      setRecommendation(response.data.recommendation);
      setElasticity(response.data.elasticity);
    } catch (err) {
      setError(
        "Backend connection failed. Please check the server."
      );
    } finally {
      setLoading(false);
    }
  };

  // SAVE SCENARIO TO MONGODB
  const saveScenario = async () => {
    try {
      if (!scenarioName.trim()) {
        setError("Please enter a scenario name.");
        return;
      }

      if (!recommendation || estimates.length === 0) {
        setError("Please calculate cloud cost first.");
        return;
      }

      setSaving(true);
      setError("");
      setSuccess("");

      const response = await axios.post(
        `${API_BASE_URL}/api/scenarios`,
        {
          scenarioName: scenarioName.trim(),

          workload: {
            users: Number(users),
            peakReqPerSec: Number(peakReqPerSec),
            storageGB: Number(storageGB),
            dataOutGB: Number(dataOutGB),
          },

          recommendation,
          estimates,
          elasticity,
        }
      );

      setSuccess(
        response.data.message ||
          "Scenario saved successfully!"
      );

      setScenarioName("");

      await loadSavedScenarios();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to save scenario. Please check MongoDB connection."
      );
    } finally {
      setSaving(false);
    }
  };

  // EXPORT REPORT AS PDF
  const exportPDF = () => {
    if (estimates.length === 0) {
      alert("Please calculate cloud cost first!");
      return;
    }

    window.print();
  };

  // FORMAT CURRENCY
  const formatCurrency = (value) => {
    return Number(value || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });
  };

  // LOWEST MONTHLY COST
  const lowestMonthlyCost =
    estimates.length > 0
      ? Math.min(
          ...estimates.map((item) =>
            Number(item.totalMonthlyCost || 0)
          )
        )
      : 0;

  // CLOUD COST CHART
  const chartData = {
    labels: estimates.map((item) => item.model),

    datasets: [
      {
        label: "Monthly Cost (₹)",
        data: estimates.map(
          (item) => item.totalMonthlyCost
        ),
        backgroundColor: [
          "#3b82f6",
          "#10b981",
          "#8b5cf6",
          "#f59e0b",
          "#ef4444",
        ],
        borderRadius: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,

    plugins: {
      legend: {
        display: false,
      },
    },

    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Monthly Cost (₹)",
        },
      },
    },
  };

  // ELASTICITY CHART
  const elasticityChartData = {
    labels: ["Fixed Peak Provisioning", "Auto Scaling"],

    datasets: [
      {
        label: "Monthly Compute Cost (₹)",
        data: elasticity
          ? [
              elasticity.fixedPeakMonthlyCost,
              elasticity.autoScalingMonthlyCost,
            ]
          : [],
        backgroundColor: ["#ef4444", "#10b981"],
        borderRadius: 8,
      },
    ],
  };

  const elasticityChartOptions = {
    responsive: true,

    plugins: {
      legend: {
        display: false,
      },
    },

    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Monthly Compute Cost (₹)",
        },
      },
    },
  };

  return (
    <div className={darkMode ? "app dark-mode" : "app"}>
      {/* HEADER */}
      <header>
        <h1>☁ CloudWise</h1>

        <p>Smart Cloud Service Model & Cost Advisor</p>

        {/* DARK MODE BUTTON */}
        <button
          className="dark-mode-toggle"
          onClick={() => setDarkMode(!darkMode)}
        >
          {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
        </button>
      </header>

      <div className="container">
        {/* WORKLOAD INPUT SECTION */}

        <section className="input-section">
          <h2>Workload Information</h2>

          <label>Number of Users</label>

          <input
            type="number"
            min="1"
            value={users}
            onChange={(e) => setUsers(e.target.value)}
          />

          <label>Peak Requests Per Second</label>

          <input
            type="number"
            min="0"
            value={peakReqPerSec}
            onChange={(e) =>
              setPeakReqPerSec(e.target.value)
            }
          />

          <label>Storage Required (GB)</label>

          <input
            type="number"
            min="0"
            value={storageGB}
            onChange={(e) =>
              setStorageGB(e.target.value)
            }
          />

          <label>Data Transfer Out (GB)</label>

          <input
            type="number"
            min="0"
            value={dataOutGB}
            onChange={(e) =>
              setDataOutGB(e.target.value)
            }
          />

          <label>Do you need OS-level control?</label>

          <select
            value={String(osLevelControl)}
            onChange={(e) =>
              setOsLevelControl(e.target.value === "true")
            }
          >
            <option value="false">No</option>
            <option value="true">Yes</option>
          </select>

          <label>
            Does campus data need to stay on campus?
          </label>

          <select
            value={String(campusDataRequired)}
            onChange={(e) =>
              setCampusDataRequired(
                e.target.value === "true"
              )
            }
          >
            <option value="false">No</option>
            <option value="true">Yes</option>
          </select>

          <button
            onClick={calculateCost}
            disabled={loading}
          >
            {loading
              ? "Calculating..."
              : "Calculate Cloud Cost"}
          </button>

          {error && <p className="error">{error}</p>}

          {success && (
            <p className="success">{success}</p>
          )}
        </section>

        {/* RESULTS SECTION */}

        <section className="result-section">
          {/* DASHBOARD SUMMARY CARDS */}

          <div className="summary-cards">
            <div className="summary-card">
              <h3>Cloud Service Models</h3>

              <h2>{estimates.length}</h2>

              <p>Models Compared</p>
            </div>

            <div className="summary-card">
              <h3>Lowest Monthly Cost</h3>

              <h2>
                ₹{formatCurrency(lowestMonthlyCost)}
              </h2>

              <p>Most Economical Option</p>
            </div>

            <div className="summary-card">
              <h3>Recommended Model</h3>

              <h2>
                {recommendation?.serviceModel ||
                  "Not Available"}
              </h2>

              <p>Best Cloud Deployment</p>
            </div>

            <div className="summary-card">
              <h3>Estimated Monthly Cost</h3>

              <h2>
                ₹
                {formatCurrency(
                  recommendation?.estimatedMonthlyCost
                )}
              </h2>

              <p>Recommended Budget</p>
            </div>
          </div>

          {/* MONTHLY COST COMPARISON */}

          <h2>Monthly Cost Comparison</h2>

          {estimates.length > 0 && (
            <button
              onClick={exportPDF}
              className="export-pdf-button"
            >
              📄 Export Report as PDF
            </button>
          )}

          {estimates.length === 0 ? (
            <p>
              Enter workload details and calculate
              your cloud cost.
            </p>
          ) : (
            <>
              {/* SAVE SCENARIO SECTION */}

              <div className="recommendation-card">
                <h2>💾 Save Your Cloud Scenario</h2>

                <label>Scenario Name</label>

                <input
                  type="text"
                  placeholder="Example: College Project Cloud"
                  value={scenarioName}
                  onChange={(e) =>
                    setScenarioName(e.target.value)
                  }
                />

                <button
                  onClick={saveScenario}
                  disabled={saving}
                >
                  {saving
                    ? "Saving Scenario..."
                    : "Save Scenario to Database"}
                </button>
              </div>

              {/* RECOMMENDATION */}

              {recommendation && (
                <div className="recommendation-card">
                  <h2>⭐ Recommended Cloud Service Model</h2>

                  <h1>{recommendation.serviceModel}</h1>

                  <h3>
                    Estimated Monthly Cost: ₹
                    {formatCurrency(
                      recommendation.estimatedMonthlyCost
                    )}
                  </h3>

                  <p>{recommendation.reason}</p>

                  <div className="deployment-card">
                    <h2>☁ Deployment Model</h2>

                    <h1>
                      {recommendation.deploymentModel}
                    </h1>

                    <p>
                      {recommendation.deploymentReason}
                    </p>
                  </div>
                </div>
              )}

              {/* COST CARDS */}

              <div className="result-grid">
                {estimates.map((item) => (
                  <div
                    className="result-card"
                    key={item.model}
                  >
                    <h3>{item.model}</h3>

                    <p>
                      Compute Cost: ₹
                      {formatCurrency(item.computeCost)}
                    </p>

                    <p>
                      Storage Cost: ₹
                      {formatCurrency(item.storageCost)}
                    </p>

                    <p>
                      Transfer Cost: ₹
                      {formatCurrency(item.transferCost)}
                    </p>

                    <h3>
                      Total: ₹
                      {formatCurrency(
                        item.totalMonthlyCost
                      )}
                    </h3>
                  </div>
                ))}
              </div>

              {/* COST COMPARISON CHART */}

              <div style={{ marginTop: "35px" }}>
                <h2>Cloud Cost Analysis Chart</h2>

                <Bar
                  data={chartData}
                  options={chartOptions}
                />
              </div>

              {/* ELASTICITY SIMULATOR */}

              {elasticity && (
                <div className="elasticity-section">
                  <h2>⚡ Elasticity Simulator</h2>

                  <p>
                    Compare fixed peak provisioning with
                    simulated auto-scaling.
                  </p>

                  <div className="result-grid">
                    <div className="result-card">
                      <h3>Fixed Peak Instances</h3>

                      <h1>
                        {elasticity.fixedPeakInstances}
                      </h1>

                      <p>
                        Instances provisioned for peak traffic.
                      </p>
                    </div>

                    <div className="result-card">
                      <h3>Auto Scaling Instances</h3>

                      <h1>
                        {elasticity.averageInstances}
                      </h1>

                      <p>
                        Instances for simulated average traffic.
                      </p>
                    </div>

                    <div className="result-card">
                      <h3>Monthly Scaling Savings</h3>

                      <h1>
                        ₹
                        {formatCurrency(
                          elasticity.scalingSavings
                        )}
                      </h1>

                      <p>
                        Savings compared with fixed peak provisioning.
                      </p>
                    </div>

                    <div className="result-card">
                      <h3>Scaling Savings</h3>

                      <h1>
                        {formatCurrency(
                          elasticity.scalingSavingsPercentage
                        )}
                        %
                      </h1>

                      <p>
                        Estimated compute cost reduction.
                      </p>
                    </div>

                    <div className="result-card">
                      <h3>Overprovisioning Waste</h3>

                      <h1>
                        {formatCurrency(
                          elasticity.overProvisioningWastePercentage
                        )}
                        %
                      </h1>

                      <p>
                        Estimated unused capacity reduction potential.
                      </p>
                    </div>
                  </div>

                  <div style={{ marginTop: "35px" }}>
                    <h2>Fixed vs Auto Scaling Cost</h2>

                    <Bar
                      data={elasticityChartData}
                      options={elasticityChartOptions}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        {/* SAVED SCENARIOS SECTION */}

        <section
          className="result-section"
          style={{ marginTop: "30px" }}
        >
          <h2>📂 Saved Cloud Scenarios</h2>

          <button
            onClick={loadSavedScenarios}
            disabled={scenariosLoading}
          >
            {scenariosLoading
              ? "Loading Scenarios..."
              : "Refresh Saved Scenarios"}
          </button>

          {scenariosError && (
            <p className="error">{scenariosError}</p>
          )}

          {scenariosLoading ? (
            <p>Loading saved scenarios...</p>
          ) : savedScenarios.length === 0 ? (
            <p>
              No saved scenarios found. Calculate a cloud
              estimate and save a scenario first.
            </p>
          ) : (
            <div
              className="result-grid"
              style={{ marginTop: "20px" }}
            >
              {savedScenarios.map((scenario) => (
                <div
                  className="result-card"
                  key={scenario._id}
                >
                  <h3>{scenario.scenarioName}</h3>

                  <p>
                    Saved On:{" "}
                    {scenario.createdAt
                      ? new Date(
                          scenario.createdAt
                        ).toLocaleString()
                      : "Date unavailable"}
                  </p>

                  <p>
                    Users:{" "}
                    {scenario.workload?.users ?? "N/A"}
                  </p>

                  <p>
                    Peak Requests/sec:{" "}
                    {scenario.workload?.peakReqPerSec ?? "N/A"}
                  </p>

                  <p>
                    Storage:{" "}
                    {scenario.workload?.storageGB ?? "N/A"} GB
                  </p>

                  <p>
                    Data Transfer Out:{" "}
                    {scenario.workload?.dataOutGB ?? "N/A"} GB
                  </p>

                  {scenario.recommendation && (
                    <>
                      <h4>
                        Recommended Model:{" "}
                        {scenario.recommendation.serviceModel ||
                          "N/A"}
                      </h4>

                      <p>
                        Estimated Monthly Cost: ₹
                        {formatCurrency(
                          scenario.recommendation
                            .estimatedMonthlyCost
                        )}
                      </p>

                      <p>
                        Deployment Model:{" "}
                        {scenario.recommendation
                          .deploymentModel || "N/A"}
                      </p>
                    </>
                  )}

                  <button
                    onClick={() =>
                      deleteScenario(scenario._id)
                    }
                    className="delete-scenario-button"
                  >
                    Delete Scenario
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;