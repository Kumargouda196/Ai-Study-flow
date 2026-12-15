
import { useState } from "react";

import {
  Plus,
  X,
  BookOpen,
  CalendarDays,
  Clock,
  Pencil,
  Trash2,
  Play,
  CheckCircle2
} from "lucide-react";

function Dashboard({
  tasks = [],
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  onStartFocus
}) {
  const initialFormData = {
    title: "",
    subject: "",
    time: "",
    end: "",
    priority: "Medium",
    plannedFocusMinutes: 25
  };

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(initialFormData);

  function resetForm() {
    setFormData({ ...initialFormData });
    setEditingId(null);
    setShowForm(false);
  }

  function openAddForm() {
    setFormData({ ...initialFormData });
    setEditingId(null);
    setShowForm(true);
  }

  function openEditForm(task) {
    setFormData({
      title: task.title || "",
      subject: task.subject || "",
      time: task.time || "",
      end: task.end || "",
      priority: task.priority || "Medium",
      plannedFocusMinutes: Number(task.plannedFocusMinutes) || 25
    });

    setEditingId(task.id);
    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      !formData.title.trim() ||
      !formData.subject.trim() ||
      !formData.time ||
      !formData.end
    ) {
      alert("Please fill in all fields.");
      return;
    }

    if (formData.end <= formData.time) {
      alert("End time must be later than start time.");
      return;
    }

    const plannedMinutes = Number(formData.plannedFocusMinutes);

    if (
      !Number.isInteger(plannedMinutes) ||
      plannedMinutes < 1 ||
      plannedMinutes > 600
    ) {
      alert("Please enter a whole number between 1 and 600 minutes.");
      return;
    }

    const taskData = {
      ...formData,
      title: formData.title.trim(),
      subject: formData.subject.trim(),
      plannedFocusMinutes: plannedMinutes
    };

    try {
      setSaving(true);

      if (editingId !== null) {
        await onUpdateTask(editingId, taskData);
        alert("Task updated successfully!");
      } else {
        await onCreateTask(taskData);
        alert("Task created successfully!");
      }

      resetForm();
    } catch (error) {
      console.error("Task Save Error:", error);
      alert(error.message || "Unable to save task.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleTask(task) {
    try {
      await onUpdateTask(task.id, {
        completed: !task.completed
      });
    } catch (error) {
      console.error("Task Update Error:", error);
      alert(error.message || "Unable to update task.");
    }
  }

  async function deleteTask(taskId) {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await onDeleteTask(taskId);
      alert("Task deleted successfully!");
    } catch (error) {
      console.error("Delete Task Error:", error);
      alert(error.message || "Unable to delete task.");
    }
  }

  function formatTime(time) {
    if (!time) return "";

    const [hour, minute] = time.split(":");
    const h = Number(hour);

    return `${h % 12 || 12}:${minute} ${h >= 12 ? "PM" : "AM"}`;
  }

  const sortedTasks = [...tasks].sort((a, b) =>
    (a.time || "").localeCompare(b.time || "")
  );

  const completedTasks = tasks.filter(task => task.completed).length;

  return (
    <main className="study-dashboard dashboard-add-only">

      {/* WELCOME SECTION */}
      <section className="study-welcome">
        <div>
          <p className="eyebrow">YOUR LEARNING SPACE</p>
          <h1>Welcome back! 👋</h1>
          <p>
            Plan your next study session and keep moving towards your goals.
          </p>
        </div>

        <div className="study-date">
          <CalendarDays size={17} />
          {new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
          })}
        </div>
      </section>

      {/* ADD TASK CARD */}
      <section className="study-glass-panel dashboard-add-panel">
        <div className="dashboard-add-icon">
          <BookOpen size={32} />
        </div>

        <p className="eyebrow">STAY ON TRACK</p>

        <h2>Create Your Study Task</h2>

        <p>
          Add a subject, choose your study time, and set your focus duration.
        </p>

        <button
          type="button"
          className="study-add-button dashboard-main-add-button"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Task
        </button>
      </section>

      {/* ALL TASKS IN ONE CARD */}
      <section className="study-glass-panel study-task-section dashboard-all-tasks">

        <div className="study-panel-heading">
          <div>
            <p className="eyebrow">YOUR LEARNING ACTIVITIES</p>
            <h2>My Study Tasks</h2>
          </div>

          <span className="small-tag">
            {tasks.length} {tasks.length === 1 ? "Task" : "Tasks"}
          </span>
        </div>

        <div className="study-task-summary">
          <BookOpen size={16} />
          {completedTasks} of {tasks.length} tasks completed
        </div>

        {tasks.length === 0 ? (
          <div className="empty-tasks">
            <BookOpen size={28} />
            <h3>No tasks added yet</h3>
            <p>Click Add Task to create your first study task.</p>
          </div>
        ) : (
          <div className="study-task-list">

            {sortedTasks.map(task => (
              <div
                className={`study-task-row ${task.completed ? "task-done" : ""}`}
                key={task.id}
              >

                <div className="study-task-time">
                  <Clock size={14} />
                  <span>
                    {formatTime(task.time)} – {formatTime(task.end)}
                  </span>
                </div>

                <div className="study-task-info">
                  <h3>{task.title}</h3>

                  <p>{task.subject}</p>

                  <span
                    className={`task-priority priority-${(
                      task.priority || "Medium"
                    ).toLowerCase()}`}
                  >
                    {task.priority || "Medium"} Priority
                  </span>

                  <p className="task-planned-focus">
                    <Clock size={13} />
                    Planned Focus: {Number(task.plannedFocusMinutes) || 25} minutes
                  </p>

                  {task.scheduledDay && (
                    <p className="task-planned-focus">
                      <CalendarDays size={13} />
                      {task.scheduledDay}
                    </p>
                  )}
                </div>

                <div className="study-task-actions">

                  <button
                    type="button"
                    title={task.completed ? "Mark as pending" : "Mark as completed"}
                    onClick={() => toggleTask(task)}
                  >
                    <CheckCircle2
                      size={17}
                      color={task.completed ? "#4f9c7b" : "currentColor"}
                    />
                  </button>

                  {!task.completed && (
                    <button
                      type="button"
                      className="study-start-focus-button"
                      title="Start focus session"
                      onClick={() => onStartFocus?.(task.id)}
                    >
                      <Play size={15} />
                    </button>
                  )}

                  <button
                    type="button"
                    title="Edit task"
                    onClick={() => openEditForm(task)}
                  >
                    <Pencil size={15} />
                  </button>

                  <button
                    type="button"
                    title="Delete task"
                    onClick={() => deleteTask(task.id)}
                  >
                    <Trash2 size={15} />
                  </button>

                </div>
              </div>
            ))}

          </div>
        )}

      </section>

      {/* ADD / EDIT TASK POPUP */}
      {showForm && (
        <div
          className="popup-overlay task-popup-overlay"
          onClick={resetForm}
        >
          <div
            className="task-popup-card"
            onClick={event => event.stopPropagation()}
          >
            <button
              type="button"
              className="popup-close"
              onClick={resetForm}
              aria-label="Close task form"
            >
              <X size={20} />
            </button>

            <div className="task-popup-icon">
              <BookOpen size={27} />
            </div>

            <p className="eyebrow">YOUR LEARNING SPACE</p>

            <h2>{editingId !== null ? "Edit Study Task" : "Add New Task"}</h2>

            <p className="task-popup-subtitle">
              Plan your next learning session.
            </p>

            <form
              className="study-task-form task-popup-form"
              onSubmit={handleSubmit}
            >
              <label>
                Task title
                <input
                  type="text"
                  placeholder="e.g. Learn React Components"
                  value={formData.title}
                  onChange={event =>
                    setFormData({
                      ...formData,
                      title: event.target.value
                    })
                  }
                  required
                />
              </label>

              <label>
                Subject
                <input
                  type="text"
                  placeholder="e.g. React JS"
                  value={formData.subject}
                  onChange={event =>
                    setFormData({
                      ...formData,
                      subject: event.target.value
                    })
                  }
                  required
                />
              </label>

              <label>
                Planned Focus Time (minutes)
                <input
                  type="number"
                  min="1"
                  max="600"
                  step="1"
                  value={formData.plannedFocusMinutes}
                  onChange={event =>
                    setFormData({
                      ...formData,
                      plannedFocusMinutes: event.target.value
                    })
                  }
                  required
                />
              </label>

              <label>
                Priority
                <select
                  value={formData.priority}
                  onChange={event =>
                    setFormData({
                      ...formData,
                      priority: event.target.value
                    })
                  }
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </label>

              <div className="task-time-inputs">
                <label>
                  Start time
                  <input
                    type="time"
                    value={formData.time}
                    onChange={event =>
                      setFormData({
                        ...formData,
                        time: event.target.value
                      })
                    }
                    required
                  />
                </label>

                <label>
                  End time
                  <input
                    type="time"
                    value={formData.end}
                    onChange={event =>
                      setFormData({
                        ...formData,
                        end: event.target.value
                      })
                    }
                    required
                  />
                </label>
              </div>

              <div className="study-form-actions">
                <button type="submit" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editingId !== null
                      ? "Update Task"
                      : "Save Task"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                >
                  <X size={15} />
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </main>
  );
}

export default Dashboard;
