
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    subject: {
      type: String,
      required: true,
      trim: true
    },

    time: {
      type: String,
      required: true
    },

    end: {
      type: String,
      required: true
    },

    // Planned focus time in minutes
    plannedFocusMinutes: {
      type: Number,
      required: true,
      default: 25,
      min: 1,
      max: 600
    },

    completed: {
      type: Boolean,
      default: false
    },

    scheduledDay: {
      type: String,
      default: ""
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium"
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

const Task = mongoose.model("Task", taskSchema);

module.exports = Task;
