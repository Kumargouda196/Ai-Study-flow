
import { useState, useEffect, useRef } from "react";

import { Trophy, X } from "lucide-react";

import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Schedule from "./pages/Schedule";
import Auth from "./pages/Auth";
import Achievements from "./pages/Achievements";
import Pomodoro from "./pages/Pomodoro";

import "./App.css";
import "./NavbarLayout.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [selectedPeriod, setSelectedPeriod] = useState("3D");

  // NAVBAR SEARCH
  const [searchTerm, setSearchTerm] = useState("");

  // Selected task to highlight inside Schedule
  const [highlightedScheduleTaskId, setHighlightedScheduleTaskId] =
    useState("");

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);

  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("aiStudyFlowUser");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [taskError, setTaskError] = useState("");

  const [selectedTaskId, setSelectedTaskId] = useState("");

  // START FOCUS SESSION
  function handleStartFocus(taskId) {
    const taskExists = tasks.some(
      (task) => String(task.id) === String(taskId)
    );

    if (!taskExists) {
      alert("This task could not be found.");
      return;
    }

    setSelectedTaskId(String(taskId));
    setActivePage("Pomodoro");
  }

  // SELECT TASK FROM NAVBAR SEARCH
  function handleSelectSearchTask(taskId) {
    const selectedTask = tasks.find(
      (task) => String(task.id) === String(taskId)
    );

    if (!selectedTask) {
      return;
    }

    setHighlightedScheduleTaskId(String(selectedTask.id));
    setSearchTerm("");
    setActivePage("Schedule");
  }

  // ACHIEVEMENT NOTIFICATION
  const [achievementNotification, setAchievementNotification] =
    useState(null);

  useEffect(() => {
    if (!achievementNotification) return;

    const timer = setTimeout(() => {
      setAchievementNotification(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [achievementNotification]);

  const previousCompletedCount = useRef(null);

  const achievementMilestones = [
    {
      id: 1,
      title: "First Step",
      description: "Complete your first study task.",
      target: 1
    },
    {
      id: 2,
      title: "Getting Started",
      description: "Complete 5 study tasks.",
      target: 5
    },
    {
      id: 3,
      title: "Learning Champion",
      description: "Complete 10 study tasks.",
      target: 10
    },
    {
      id: 4,
      title: "Study Master",
      description: "Complete 25 study tasks.",
      target: 25
    },
    {
      id: 5,
      title: "Productivity Legend",
      description: "Complete 50 study tasks.",
      target: 50
    }
  ];

  useEffect(() => {
    if (!isLoggedIn) {
      previousCompletedCount.current = null;
      return;
    }

    if (tasksLoading) return;

    const completedCount = tasks.filter(
      (task) => task.completed === true
    ).length;

    if (previousCompletedCount.current === null) {
      previousCompletedCount.current = completedCount;
      return;
    }

    const previousCount = previousCompletedCount.current;

    const newlyUnlocked = achievementMilestones.find(
      (item) =>
        previousCount < item.target &&
        completedCount >= item.target
    );

    previousCompletedCount.current = completedCount;

    if (newlyUnlocked) {
      setAchievementNotification(newlyUnlocked);
    }
  }, [tasks, isLoggedIn, tasksLoading]);

  // FETCH TASKS FROM MONGODB
  async function loadTasks(token) {
    if (!token) return;

    setTasksLoading(true);
    setTaskError("");

    try {
      const response = await fetch(
        "http://localhost:4000/api/tasks",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch tasks");
      }

      const formattedTasks = data.tasks.map((task) => ({
        ...task,
        id: task._id
      }));

      setTasks(formattedTasks);

    } catch (error) {
      console.error("Fetch Tasks Error:", error);
      setTaskError(error.message);

    } finally {
      setTasksLoading(false);
    }
  }

  // CREATE TASK
  async function createTask(taskData) {
    const token = localStorage.getItem("aiStudyFlowToken");

    const response = await fetch(
      "http://localhost:4000/api/tasks",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(taskData)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to create task");
    }

    await loadTasks(token);
  }

  // UPDATE TASK
  async function updateTask(taskId, updates) {
    const token = localStorage.getItem("aiStudyFlowToken");

    const response = await fetch(
      `http://localhost:4000/api/tasks/${taskId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(updates)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to update task");
    }

    await loadTasks(token);
  }

  // DELETE TASK
  async function deleteTask(taskId) {
    const token = localStorage.getItem("aiStudyFlowToken");

    const response = await fetch(
      `http://localhost:4000/api/tasks/${taskId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to delete task");
    }

    await loadTasks(token);
  }

  // VERIFY LOGIN SESSION
  useEffect(() => {
    async function verifyLogin() {
      const token = localStorage.getItem("aiStudyFlowToken");

      if (!token) {
        setAuthChecking(false);
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:4000/api/auth/me",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Login session expired");
        }

        setUser(data.user);

        localStorage.setItem(
          "aiStudyFlowUser",
          JSON.stringify(data.user)
        );

        setIsLoggedIn(true);

        await loadTasks(token);

      } catch (error) {
        console.error("Login Verification Error:", error);

        localStorage.removeItem("aiStudyFlowToken");
        localStorage.removeItem("aiStudyFlowUser");

        setUser(null);
        setIsLoggedIn(false);
        setTasks([]);

      } finally {
        setAuthChecking(false);
      }
    }

    verifyLogin();
  }, []);

  // LOGIN
  function handleLogin(userData) {
    const { token, ...userDetails } = userData;

    localStorage.setItem("aiStudyFlowToken", token);

    localStorage.setItem(
      "aiStudyFlowUser",
      JSON.stringify(userDetails)
    );

    setUser(userDetails);
    setIsLoggedIn(true);
    setActivePage("Dashboard");

    loadTasks(token);
  }

  // LOGOUT
  function handleLogout() {
    localStorage.removeItem("aiStudyFlowToken");
    localStorage.removeItem("aiStudyFlowUser");

    setUser(null);
    setIsLoggedIn(false);
    setTasks([]);
    setTaskError("");
    setSelectedTaskId("");
    setHighlightedScheduleTaskId("");
    setAchievementNotification(null);
    setSearchTerm("");

    setActivePage("Dashboard");
  }

  // SHARED SETTINGS
  const [settings, setSettings] = useState(() => {
    const defaultSettings = {
      theme: "light",
      notifications: true,
      studyDuration: 25,
      breakDuration: 5
    };

    try {
      const saved = localStorage.getItem("aiStudyFlowSettings");

      return saved
        ? { ...defaultSettings, ...JSON.parse(saved) }
        : defaultSettings;

    } catch {
      return defaultSettings;
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "aiStudyFlowSettings",
      JSON.stringify(settings)
    );
  }, [settings]);

  // POMODORO STATISTICS
  const [completedSessions, setCompletedSessions] = useState(() => {
    try {
      return Number(
        localStorage.getItem("aiStudyFlowPomodoroSessions")
      ) || 0;
    } catch {
      return 0;
    }
  });

  const [focusSeconds, setFocusSeconds] = useState(() => {
    try {
      const savedSeconds = Number(
        localStorage.getItem("aiStudyFlowFocusSeconds")
      );

      return Number.isFinite(savedSeconds)
        ? Math.max(0, savedSeconds)
        : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "aiStudyFlowPomodoroSessions",
      String(completedSessions)
    );
  }, [completedSessions]);

  useEffect(() => {
    localStorage.setItem(
      "aiStudyFlowFocusSeconds",
      String(focusSeconds)
    );
  }, [focusSeconds]);

  // PAGE TITLES
  const pageTitles = {
    Dashboard: "Dashboard",
    Schedule: "Schedule",
    Achievements: "Achievements",
    Pomodoro: "Focus Session"
  };

  // AUTHENTICATION CHECKING
  if (authChecking) {
    return (
      <div className="auth-container">
        Checking login...
      </div>
    );
  }

  // LOGIN PAGE
  if (!isLoggedIn) {
    return (
      <div
        className={`auth-theme-wrapper ${
          settings.theme === "dark" ? "theme-dark" : "theme-light"
        }`}
      >
        <Auth onLogin={handleLogin} />
      </div>
    );
  }

  // MAIN APPLICATION
  return (
    <div
      className={`app-layout app-full-width ${
        settings.theme === "dark" ? "theme-dark" : "theme-light"
      }`}
    >

      {/* ACHIEVEMENT NOTIFICATION */}
      {achievementNotification && (
        <div
          role="alert"
          className="achievement-notification"
        >
          <div className="achievement-notification-heading">
            <div>
              <Trophy size={28} color="#d49a27" />
              <strong>Achievement Unlocked!</strong>
            </div>

            <button
              type="button"
              onClick={() => setAchievementNotification(null)}
              aria-label="Close notification"
            >
              <X size={20} />
            </button>
          </div>

          <h3>{achievementNotification.title}</h3>

          <p>{achievementNotification.description}</p>

          <p className="achievement-notification-footer">
            Great work! Keep learning!
          </p>
        </div>
      )}

      <div className="main-content">

        {/* NAVBAR */}
        <Navbar
          pageTitle={pageTitles[activePage] || activePage}
          activePage={activePage}
          setActivePage={setActivePage}
          onLogout={handleLogout}
          selectedPeriod={selectedPeriod}
          setSelectedPeriod={setSelectedPeriod}
          user={user}
          settings={settings}
          setSettings={setSettings}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          tasks={tasks}
          onSelectSearchTask={handleSelectSearchTask}
        />

        <main className="page-content">

          {/* DASHBOARD */}
          {activePage === "Dashboard" && (
            <Dashboard
              selectedPeriod={selectedPeriod}
              tasks={tasks}
              setTasks={setTasks}
              completedSessions={completedSessions}
              focusSeconds={focusSeconds}
              onCreateTask={createTask}
              onUpdateTask={updateTask}
              onDeleteTask={deleteTask}
              onStartFocus={handleStartFocus}
            />
          )}

          {/* SCHEDULE */}
          {activePage === "Schedule" && (
            <Schedule
              tasks={tasks}
              searchTerm={searchTerm}
              highlightedTaskId={highlightedScheduleTaskId}
              onUpdateTask={updateTask}
              onDeleteTask={deleteTask}
              onStartFocus={handleStartFocus}
            />
          )}

          {/* ACHIEVEMENTS */}
          {activePage === "Achievements" && (
            <Achievements tasks={tasks} />
          )}

          {/* POMODORO */}
          {activePage === "Pomodoro" && (
            <Pomodoro
              tasks={tasks}
              selectedTaskId={selectedTaskId}
              setSelectedTaskId={setSelectedTaskId}
              completedSessions={completedSessions}
              setCompletedSessions={setCompletedSessions}
              focusSeconds={focusSeconds}
              setFocusSeconds={setFocusSeconds}
              settings={settings}
              onUpdateTask={updateTask}
              onBack={() => setActivePage("Dashboard")}
            />
          )}

        </main>
      </div>
    </div>
  );
}

export default App;
