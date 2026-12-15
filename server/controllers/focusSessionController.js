
const FocusSession = require("../models/focusSession");

// SAVE A COMPLETED FOCUS SESSION
const createFocusSession = async (req, res) => {
  try {
    const {
      taskId,
      taskTitle,
      subject,
      durationSeconds,
      startedAt,
      completedAt
    } = req.body;

    // Validate required fields
    if (
      !durationSeconds ||
      !startedAt ||
      !completedAt ||
      Number(durationSeconds) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Duration, start time and completion time are required."
      });
    }

    const startDate = new Date(startedAt);
    const completionDate = new Date(completedAt);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(completionDate.getTime()) ||
      completionDate < startDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid focus session dates."
      });
    }

    // Create session for the logged-in student
    const session = await FocusSession.create({
      userId: req.user.id || req.user._id,
      taskId: taskId || null,
      taskTitle: taskTitle || "",
      subject: subject || "",
      durationSeconds: Number(durationSeconds),
      startedAt: startDate,
      completedAt: completionDate
    });

    return res.status(201).json({
      success: true,
      message: "Focus session saved successfully.",
      session
    });

  } catch (error) {
    console.error("Create Focus Session Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save focus session."
    });
  }
};


// GET LOGGED-IN STUDENT'S FOCUS HISTORY
const getFocusSessions = async (req, res) => {
  try {
    const sessions = await FocusSession.find({
      userId: req.user.id || req.user._id
    }).sort({
      completedAt: -1
    });

    return res.status(200).json({
      success: true,
      count: sessions.length,
      sessions
    });

  } catch (error) {
    console.error("Get Focus Sessions Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve focus sessions."
    });
  }
};


module.exports = {
  createFocusSession,
  getFocusSessions
};
