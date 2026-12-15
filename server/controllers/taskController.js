
const mongoose = require("mongoose");
const Task = require("../models/task");

// CREATE A NEW TASK
const createTask = async (req, res) => {
  try {
    const {
      title,
      subject,
      time,
      end,
      plannedFocusMinutes,
      completed,
      scheduledDay,
      priority
    } = req.body;

    if (!title || !subject || !time || !end) {
      return res.status(400).json({
        success: false,
        message: "Please provide title, subject, start time and end time"
      });
    }

    const task = await Task.create({
      title,
      subject,
      time,
      end,
      plannedFocusMinutes: plannedFocusMinutes ?? 25,
      completed: completed ?? false,
      scheduledDay: scheduledDay || "",
      priority: priority || "Medium",
      userId: req.user.userId
    });

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      task
    });

  } catch (error) {
    console.error("Create Task Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while creating task"
    });
  }
};


// GET ALL TASKS
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({
      userId: req.user.userId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks
    });

  } catch (error) {
    console.error("Get Tasks Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while fetching tasks"
    });
  }
};


// UPDATE A TASK
const updateTask = async (req, res) => {
  try {
    const taskId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    const allowedFields = [
      "title",
      "subject",
      "time",
      "end",
      "plannedFocusMinutes",
      "completed",
      "scheduledDay",
      "priority"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body && req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update"
      });
    }

    const updatedTask = await Task.findOneAndUpdate(
      {
        _id: taskId,
        userId: req.user.userId
      },
      updates,
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!updatedTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task: updatedTask
    });

  } catch (error) {
    console.error("Update Task Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while updating task"
    });
  }
};


// DELETE A TASK
const deleteTask = async (req, res) => {
  try {
    const taskId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    const deletedTask = await Task.findOneAndDelete({
      _id: taskId,
      userId: req.user.userId
    });

    if (!deletedTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Task deleted successfully"
    });

  } catch (error) {
    console.error("Delete Task Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error while deleting task"
    });
  }
};


// EXPORT ALL CONTROLLERS
module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask
};
