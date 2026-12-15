
import { useState, useEffect, useRef } from "react";

import {
  CalendarDays,
  Clock3,
  Plus,
  BookOpen,
  CheckCircle2,
  Trash2,
  X,
  Play
} from "lucide-react";

function Schedule({
  tasks = [],
  onUpdateTask,
  onStartFocus,
  highlightedTaskId
}) {
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [showForm, setShowForm] = useState(false);
  const [taskDropdownOpen, setTaskDropdownOpen] = useState(false);
  const [dayDropdownOpen, setDayDropdownOpen] = useState(false);
  const [activeStatPopup, setActiveStatPopup] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    taskId: "",
    startTime: "",
    endTime: ""
  });

  const highlightedTaskRef = useRef(null);

  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
  ];

  // Find task selected from Navbar search
  const highlightedTask = tasks.find(
    task => String(task.id) === String(highlightedTaskId)
  );

  // Automatically select the highlighted task's day
  useEffect(() => {
    if (highlightedTask?.scheduledDay) {
      setSelectedDay(highlightedTask.scheduledDay);
    }
  }, [highlightedTaskId, highlightedTask?.scheduledDay]);

  // Scroll to highlighted scheduled task
  useEffect(() => {
    if (
      highlightedTaskId &&
      highlightedTask?.scheduledDay &&
      highlightedTaskRef.current
    ) {
      highlightedTaskRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }
  }, [highlightedTaskId, highlightedTask, selectedDay]);

  // Tasks scheduled for selected day
  const filteredSessions = tasks
    .filter(task => task.scheduledDay === selectedDay)
    .sort((a, b) =>
      String(a.time || "").localeCompare(String(b.time || ""))
    );

  // Tasks not yet scheduled
  const unscheduledTasks = tasks.filter(
    task => !task.scheduledDay
  );

  // Statistics
  const totalCount = tasks.length;

  const completedTasks = tasks.filter(
    task => task.completed
  );

  const scheduledTasks = tasks.filter(
    task => Boolean(task.scheduledDay)
  );

  const completedCount = completedTasks.length;
  const scheduledCount = scheduledTasks.length;

  // Statistics popup content
  const popupTasks =
    activeStatPopup === "total"
      ? tasks
      : activeStatPopup === "completed"
        ? completedTasks
        : activeStatPopup === "scheduled"
          ? scheduledTasks
          : [];

  const popupTitle =
    activeStatPopup === "total"
      ? "All Tasks"
      : activeStatPopup === "completed"
        ? "Completed Tasks"
        : activeStatPopup === "scheduled"
          ? "Scheduled Tasks"
          : "";

  // Reset scheduling form
  const resetForm = () => {
    setFormData({
      taskId: "",
      startTime: "",
      endTime: ""
    });

    setTaskDropdownOpen(false);
    setDayDropdownOpen(false);
    setShowForm(false);
  };

  // Open Schedule Existing Task popup
  const openScheduleForm = () => {
    setFormData({
      taskId: "",
      startTime: "",
      endTime: ""
    });

    setShowForm(true);
    setTaskDropdownOpen(false);
    setDayDropdownOpen(false);
  };

  // Select an existing Dashboard task
  const handleTaskChange = taskId => {
    const selectedTask = tasks.find(
      task => String(task.id) === String(taskId)
    );

    setFormData({
      taskId: String(taskId),
      startTime: selectedTask?.time || "",
      endTime: selectedTask?.end || ""
    });
  };

  // Save schedule to MongoDB
  const handleScheduleTask = async e => {
    e.preventDefault();

    const selectedTask = tasks.find(
      task => String(task.id) === String(formData.taskId)
    );

    if (!selectedTask) {
      alert("Please select a task.");
      return;
    }

    if (!formData.startTime || !formData.endTime) {
      alert("Please select start and end times.");
      return;
    }

    if (formData.endTime <= formData.startTime) {
      alert("End time must be later than start time.");
      return;
    }

    // Check overlapping scheduled tasks
    const hasConflict = tasks.some(session => {
      if (String(session.id) === String(selectedTask.id)) {
        return false;
      }

      if (session.scheduledDay !== selectedDay) {
        return false;
      }

      return (
        formData.startTime < session.end &&
        formData.endTime > session.time
      );
    });

    if (hasConflict) {
      alert("This time overlaps with another scheduled task.");
      return;
    }

    try {
      setSaving(true);

      await onUpdateTask(selectedTask.id, {
        scheduledDay: selectedDay,
        time: formData.startTime,
        end: formData.endTime
      });

      resetForm();
      alert("Task scheduled successfully!");

    } catch (error) {
      alert(error.message || "Unable to schedule task.");
    } finally {
      setSaving(false);
    }
  };

  // Remove from weekly schedule without deleting the task
  const removeFromSchedule = async id => {
    try {
      await onUpdateTask(id, {
        scheduledDay: ""
      });

      alert("Task removed from schedule.");

    } catch (error) {
      alert(error.message || "Unable to remove task from schedule.");
    }
  };

  return (
    <div className="schedule-page">

      {/* PAGE HEADING */}

      <div className="schedule-heading">
        <div>
          <h1>My Schedule</h1>
          <p>Plan when you will complete your study tasks.</p>
        </div>

        <button
          type="button"
          className="schedule-add-button"
          onClick={openScheduleForm}
          disabled={unscheduledTasks.length === 0}
        >
          <Plus size={18} />
          Schedule Existing Task
        </button>
      </div>

      {/* SCHEDULE STATISTICS */}

      <div className="schedule-stats">

        <button
          type="button"
          className="schedule-stat-card"
          onClick={() => setActiveStatPopup("total")}
        >
          <div className="schedule-stat-icon">
            <CalendarDays size={22} />
          </div>

          <div>
            <p>Total Tasks</p>
            <h2>{totalCount}</h2>
          </div>
        </button>

        <button
          type="button"
          className="schedule-stat-card"
          onClick={() => setActiveStatPopup("completed")}
        >
          <div className="schedule-stat-icon">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <p>Completed Tasks</p>
            <h2>{completedCount}</h2>
          </div>
        </button>

        <button
          type="button"
          className="schedule-stat-card"
          onClick={() => setActiveStatPopup("scheduled")}
        >
          <div className="schedule-stat-icon">
            <Clock3 size={22} />
          </div>

          <div>
            <p>Scheduled Tasks</p>
            <h2>{scheduledCount}</h2>
          </div>
        </button>

      </div>

      {/* WEEKLY PLANNER */}

      <div className="schedule-calendar-card">

        <div className="schedule-section-heading">
          <div>
            <h2>Weekly Planner</h2>
            <p>Select a day to view your scheduled tasks.</p>
          </div>
        </div>

        {/* DAY SELECTION */}

        <div className="schedule-day-list">

          {days.map(day => (
            <button
              type="button"
              key={day}
              className={`schedule-day-button ${
                selectedDay === day ? "active" : ""
              }`}
              onClick={() => setSelectedDay(day)}
            >
              {day.substring(0, 3)}
            </button>
          ))}

        </div>

        {/* SELECTED DAY TASKS */}

        <div className="schedule-session-heading">
          <h3>{selectedDay}'s Schedule</h3>
          <span>{filteredSessions.length} tasks</span>
        </div>

        <div className="schedule-session-list">

          {filteredSessions.length === 0 ? (

            <div className="schedule-empty">
              <CalendarDays size={38} />
              <h3>No tasks scheduled</h3>
              <p>
                Use Schedule Existing Task to add a Dashboard task to this day.
              </p>
            </div>

          ) : (

            filteredSessions.map(task => {
              const isHighlighted =
                String(task.id) === String(highlightedTaskId);

              return (
                <div
                  className={`schedule-session ${
                    task.completed ? "completed" : ""
                  } ${
                    isHighlighted ? "search-highlight" : ""
                  }`}
                  key={task.id}
                  ref={isHighlighted ? highlightedTaskRef : null}
                >

                  <div className="schedule-session-time">
                    <Clock3 size={16} />
                    <span>
                      {task.time} - {task.end}
                    </span>
                  </div>

                  <div className="schedule-session-details">

                    <h3>{task.title}</h3>

                    <p>
                      <BookOpen size={14} />
                      {task.subject || "No subject"}
                    </p>

                    <p className="schedule-focus-time">
                      <Clock3 size={14} />
                      Planned Focus:{" "}
                      {Number(task.plannedFocusMinutes) || 25} minutes
                    </p>

                    {isHighlighted && (
                      <span className="schedule-search-label">
                        Selected from search
                      </span>
                    )}

                  </div>

                  <div className="schedule-session-actions">

                    <span className="schedule-task-status">
                      {task.completed ? "Completed" : "Pending"}
                    </span>

                    {!task.completed && (
                      <button
                        type="button"
                        className="schedule-start-focus-button"
                        onClick={() => onStartFocus?.(task.id)}
                        title="Start focus session"
                      >
                        <Play size={15} />
                        Start Focus
                      </button>
                    )}

                    <button
                      type="button"
                      className="schedule-delete-button"
                      onClick={() => removeFromSchedule(task.id)}
                      title="Remove from schedule"
                    >
                      <Trash2 size={18} />
                    </button>

                  </div>

                </div>
              );
            })

          )}

        </div>
      </div>

      {/* STATISTICS POPUP */}

      {activeStatPopup && (

        <div
          className="popup-overlay"
          onClick={() => setActiveStatPopup(null)}
        >

          <div
            className="schedule-popup-card schedule-stat-popup"
            onClick={e => e.stopPropagation()}
          >

            <button
              type="button"
              className="popup-close"
              onClick={() => setActiveStatPopup(null)}
            >
              <X size={20} />
            </button>

            <h2>{popupTitle}</h2>

            <p className="schedule-popup-subtitle">
              {popupTasks.length}{" "}
              {popupTasks.length === 1 ? "task" : "tasks"} found
            </p>

            <div className="schedule-stat-popup-list">

              {popupTasks.length === 0 ? (

                <div className="schedule-empty">
                  <BookOpen size={32} />
                  <h3>No tasks found</h3>
                  <p>Tasks matching this category will appear here.</p>
                </div>

              ) : (

                popupTasks.map(task => (

                  <div
                    className="schedule-stat-popup-task"
                    key={task.id}
                  >

                    <div className="schedule-stat-popup-task-info">

                      <h3>{task.title}</h3>

                      <p>
                        <BookOpen size={14} />
                        {task.subject || "No subject"}
                      </p>

                      <p>
                        <Clock3 size={14} />
                        {task.time || "No start time"}
                        {task.end ? ` - ${task.end}` : ""}
                      </p>

                      {task.scheduledDay && (
                        <p>
                          <CalendarDays size={14} />
                          {task.scheduledDay}
                        </p>
                      )}

                    </div>

                    <span
                      className={`schedule-task-status ${
                        task.completed ? "completed" : ""
                      }`}
                    >
                      {task.completed ? "Completed" : "Pending"}
                    </span>

                  </div>

                ))

              )}

            </div>

          </div>

        </div>

      )}

      {/* SCHEDULE EXISTING TASK POPUP */}

      {showForm && (

        <div
          className="popup-overlay"
          onClick={resetForm}
        >

          <div
            className="schedule-popup-card"
            onClick={e => e.stopPropagation()}
          >

            <button
              type="button"
              className="popup-close"
              onClick={resetForm}
            >
              <X size={20} />
            </button>

            <h2>Schedule Existing Task</h2>

            <p className="schedule-popup-subtitle">
              Choose a Dashboard task and assign a study time.
            </p>

            <form onSubmit={handleScheduleTask}>

              <label>Select Task</label>

              <div className="custom-schedule-dropdown">

                <button
                  type="button"
                  className="schedule-dropdown-trigger"
                  onClick={() => {
                    setTaskDropdownOpen(!taskDropdownOpen);
                    setDayDropdownOpen(false);
                  }}
                >
                  <span>
                    {formData.taskId
                      ? tasks.find(
                          task => String(task.id) === String(formData.taskId)
                        )?.title
                      : "Choose a task"}
                  </span>

                  <span
                    className={`schedule-dropdown-arrow ${
                      taskDropdownOpen ? "open" : ""
                    }`}
                  >
                    ▼
                  </span>
                </button>

                {taskDropdownOpen && (

                  <div className="schedule-dropdown-menu">

                    {unscheduledTasks.length === 0 ? (

                      <p className="schedule-no-options">
                        No unscheduled tasks available.
                      </p>

                    ) : (

                      unscheduledTasks.map(task => (

                        <button
                          type="button"
                          key={task.id}
                          className="schedule-dropdown-option"
                          onClick={() => {
                            handleTaskChange(task.id);
                            setTaskDropdownOpen(false);
                          }}
                        >
                          <div>
                            <strong>{task.title}</strong>
                            <small>
                              {Number(task.plannedFocusMinutes) || 25} min planned focus
                            </small>
                          </div>
                        </button>

                      ))

                    )}

                  </div>

                )}

              </div>

              <label>Select Day</label>

              <div className="custom-schedule-dropdown">

                <button
                  type="button"
                  className="schedule-dropdown-trigger"
                  onClick={() => {
                    setDayDropdownOpen(!dayDropdownOpen);
                    setTaskDropdownOpen(false);
                  }}
                >
                  <span>{selectedDay}</span>

                  <span
                    className={`schedule-dropdown-arrow ${
                      dayDropdownOpen ? "open" : ""
                    }`}
                  >
                    ▼
                  </span>
                </button>

                {dayDropdownOpen && (

                  <div className="schedule-dropdown-menu">

                    {days.map(day => (

                      <button
                        type="button"
                        key={day}
                        className={`schedule-dropdown-option ${
                          selectedDay === day ? "selected" : ""
                        }`}
                        onClick={() => {
                          setSelectedDay(day);
                          setDayDropdownOpen(false);
                        }}
                      >
                        {day}
                      </button>

                    ))}

                  </div>

                )}

              </div>

              <label>Start Time</label>

              <input
                type="time"
                value={formData.startTime}
                onChange={e =>
                  setFormData({
                    ...formData,
                    startTime: e.target.value
                  })
                }
                required
              />

              <label>End Time</label>

              <input
                type="time"
                value={formData.endTime}
                onChange={e =>
                  setFormData({
                    ...formData,
                    endTime: e.target.value
                  })
                }
                required
              />

              <button
                type="submit"
                className="schedule-add-button"
                disabled={saving}
              >
                <Plus size={18} />
                {saving ? "Saving..." : "Save Schedule"}
              </button>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Schedule;
