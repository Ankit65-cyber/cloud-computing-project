# ☁️ CloudWise – Smart Cloud Service Model & Cost Advisor

## 📌 About the Project

CloudWise is a smart cloud cost estimation and service model advisor designed to help users estimate cloud infrastructure costs based on their workload requirements.

The application provides a dashboard for cost estimation, scenario management, and cost visualization.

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

## 📂 Project Structure

```text
CloudWise/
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
git clone YOUR_GITHUB_REPOSITORY_URL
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

Configure the MongoDB connection string in the backend `.env` file.

## 🔮 Future Scope

- Integration with real cloud provider pricing APIs.
- AWS, Azure, and Google Cloud cost comparison.
- AI-powered cloud service recommendations.
- Cloud cost optimization suggestions.
- Deployment on cloud platforms.

## 👨‍💻 Project

CloudWise – Smart Cloud Service Model & Cost Advisor

Developed as a cloud computing hackathon project.