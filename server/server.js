
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const User = require("./models/user");

const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const focusSessionRoutes = require("./routes/focusSessionRoutes");

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/focus-sessions", focusSessionRoutes);

// Home route
app.get("/", (req, res) => {
  res.send("AI-StudyFlow Backend is Running!");
});

// Test route
app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "Backend API is working successfully!"
  });
});

// User model test
app.get("/api/model-test", (req, res) => {
  res.json({
    success: true,
    message: "User Model is working!",
    modelName: User.modelName,
    collectionName: User.collection.name
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
  }
};

startServer();
