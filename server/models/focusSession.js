
const mongoose = require("mongoose");

const focusSessionSchema = new mongoose.Schema(
  {
    // Student who completed the focus session
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Task associated with this session
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      default: null
    },

    // Save task details as they were when the session happened
    taskTitle: {
      type: String,
      default: ""
    },

    subject: {
      type: String,
      default: ""
    },

    // Actual completed focus duration in seconds
    durationSeconds: {
      type: Number,
      required: true,
      min: 1
    },

    // When the focus session started
    startedAt: {
      type: Date,
      required: true
    },

    // When the focus session was completed
    completedAt: {
      type: Date,
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Improve performance when retrieving a student's history
focusSessionSchema.index({
  userId: 1,
  completedAt: -1
});

const FocusSession = mongoose.model(
  "FocusSession",
  focusSessionSchema
);

module.exports = FocusSession;
