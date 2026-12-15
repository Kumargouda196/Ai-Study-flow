
const express = require("express");
const router = express.Router();

const {
  createFocusSession,
  getFocusSessions
} = require("../controllers/focusSessionController");

const protect = require("../middleware/authMiddleware");

// Save a completed focus session
router.post("/", protect, createFocusSession);

// Get logged-in student's focus history
router.get("/", protect, getFocusSessions);

module.exports = router;
