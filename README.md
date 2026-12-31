# ☁️ CloudWise – Smart Cloud Service Model & Cost Advisor

## 📌 About the Project

CloudWise is a smart cloud cost estimation and service model advisor designed to help users estimate cloud infrastructure costs based on their workload requirements.

The application provides a dashboard for cost estimation, scenario management, and cost visualization.

## 🌐 Live Demo

- **Frontend (Live App):** https://cloudwise-frontend-cuv0.onrender.com
- **Backend (API):** https://cloudwise-backend-137o.onrender.com

> Note: Hosted on Render's free tier, so the first backend request after inactivity may take ~50 seconds to wake up.

## 🎯 Objectives

- Estimate cloud infrastructure costs.
- Help users understand cloud workload expenses.
- Provide a simple and interactive dashboard.
- Save and manage cost estimation scenarios.
- Visualize cost data using charts.

## ✨ Features

- Cloud Cost Estimation
- Interactive Dashboard
- Cost Comparison Charts
- Save Scenarios
- Delete Saved Scenarios
- PDF Export
- Dark Mode and Light Mode
- Input Validation
- MongoDB Database Integration

## 🛠️ Technologies Used

### Frontend
- React.js
- Vite
- Chart.js
- Axios
- CSS

### Backend
- Node.js
- Express.js
- MongoDB Atlas

## 🏗️ System Architecture

![CloudWise System Architecture](docs/architecture.png)

## 📂 Project Structure

```text
CloudWise/
│
├── docs/
│   └── architecture.png
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
│
├── backend/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## 🚀 Installation and Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/Ankit65-cyber/cloud-computing-project.git
```

### Step 2: Start the Backend

```bash
cd backend
npm install
npm run dev
```

Backend runs on:

```text
http://localhost:5000
```

### Step 3: Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

## 🗄️ Database

CloudWise uses MongoDB Atlas for storing saved scenarios and application data.

Configure the `MONGO_URI` connection string in the backend `.env` file (or in Render Environment Variables for deployment).

## 🔮 Future Scope

- Integration with real cloud provider pricing APIs.
- AWS, Azure, and Google Cloud cost comparison.
- AI-powered cloud service recommendations.
- Cloud cost optimization suggestions.
- Deployment on cloud platforms.

## 👨‍💻 Project

CloudWise – Smart Cloud Service Model & Cost Advisor

Developed as a cloud computing hackathon project.