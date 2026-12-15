
import { useState } from "react";

import {
  Bell,
  ChevronDown,
  CircleUserRound,
  X,
  LogOut,
  Mail,
  UserRound,
  CalendarDays,
  ShieldCheck,
  Settings as SettingsIcon,
  Search,
  LayoutDashboard,
  CalendarDays as ScheduleIcon,
  Trophy,
  Timer,
  BookOpen
} from "lucide-react";

import Settings from "../pages/Settings";
import "./TaskSearch.css";

function Navbar({
  pageTitle,
  activePage,
  setActivePage,
  onLogout,
  selectedPeriod,
  setSelectedPeriod,
  user,
  settings,
  setSettings,
  searchTerm,
  setSearchTerm,
  tasks = [],
  onSelectSearchTask
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [periodOpen, setPeriodOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const userName = user?.name || "Student";
  const userEmail = user?.email || "No email available";

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
      })
    : "Not available";

  const navigationItems = [
    {
      name: "Dashboard",
      icon: <LayoutDashboard size={17} />
    },
    {
      name: "Schedule",
      icon: <ScheduleIcon size={17} />
    },
    {
      name: "Achievements",
      icon: <Trophy size={17} />
    },
    {
      name: "Pomodoro",
      label: "Focus Session",
      icon: <Timer size={17} />
    }
  ];

  const matchingTasks = searchTerm.trim()
    ? tasks.filter((task) => {
        const query = searchTerm.trim().toLowerCase();

        return (
          (task.title || "").toLowerCase().includes(query) ||
          (task.subject || "").toLowerCase().includes(query) ||
          (task.priority || "").toLowerCase().includes(query)
        );
      })
    : [];

  function handleLogout() {
    setProfileOpen(false);
    onLogout();
  }

  function toggleSettings() {
    setSettingsOpen((previous) => !previous);
    setProfileOpen(false);
    setPeriodOpen(false);
  }

  function navigateTo(page) {
    setActivePage(page);
    setProfileOpen(false);
    setSettingsOpen(false);
    setPeriodOpen(false);
  }

  function selectTask(task) {
    const taskId = task.id || task._id;

    if (!taskId) return;

    setSearchTerm("");
    onSelectSearchTask?.(taskId);
  }

  return (
    <>
      <header className="navbar study-navbar new-study-navbar">

        
<div className="navbar-brand-area">
  <div className="navbar-brand">
    <div className="navbar-brand-icon">
      <BookOpen size={21} />
    </div>

    <span>StudyFlow</span>
  </div>
</div>

          
        <nav className="navbar-navigation">
          {navigationItems.map((item) => (
            <button
              type="button"
              key={item.name}
              className={`navbar-nav-link ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => navigateTo(item.name)}
            >
              {item.icon}
              <span>{item.label || item.name}</span>
            </button>
          ))}
        </nav>

        <div className="study-navbar-right">

          {/* TASK SEARCH */}

          <div className="navbar-search-box">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              aria-label="Search tasks"
            />

            {searchTerm && (
              <button
                type="button"
                className="navbar-search-clear"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}

            {searchTerm.trim() && (
              <div className="navbar-task-search-popup">

                <div className="navbar-search-popup-heading">
                  <strong>Search Results</strong>
                  <span>{matchingTasks.length} found</span>
                </div>

                {matchingTasks.length === 0 ? (
                  <div className="navbar-search-empty">
                    <Search size={23} />
                    <p>No matching tasks found</p>
                    <span>Try another task name or subject.</span>
                  </div>
                ) : (
                  <div className="navbar-search-results-list">
                    {matchingTasks.map((task) => (
                      <button
                        type="button"
                        key={task.id || task._id}
                        className="navbar-search-result"
                        onClick={() => selectTask(task)}
                      >
                        <div className="navbar-search-result-icon">
                          <BookOpen size={17} />
                        </div>

                        <div className="navbar-search-result-info">
                          <strong>{task.title}</strong>

                          <span>
                            {task.subject || "No subject"}
                          </span>

                          <small>
                            {task.time || "No time"}
                            {task.end ? ` - ${task.end}` : ""}
                            {" · "}
                            {task.priority || "Medium"} Priority
                          </small>
                        </div>

                        <span
                          className={`navbar-search-result-status ${
                            task.completed ? "done" : ""
                          }`}
                        >
                          {task.completed ? "Completed" : "Pending"}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="navbar-search-popup-footer">
                  Select a task to open it in Schedule.
                </div>

              </div>
            )}
          </div>

          {/* PERIOD SELECTOR */}

          {activePage === "Dashboard" && (
            <div className="period-select-wrapper">
              <button
                type="button"
                className="study-period-select"
                onClick={() => {
                  setPeriodOpen((previous) => !previous);
                  setSettingsOpen(false);
                }}
              >
                {selectedPeriod}
                <ChevronDown size={15} />
              </button>

              {periodOpen && (
                <div className="period-dropdown-menu">
                  {["3D", "7D", "30D", "All Time"].map((period) => (
                    <button
                      type="button"
                      key={period}
                      className={`period-option ${
                        selectedPeriod === period ? "active" : ""
                      }`}
                      onClick={() => {
                        setSelectedPeriod(period);
                        setPeriodOpen(false);
                      }}
                    >
                      {period}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* NOTIFICATIONS */}

          <button
            type="button"
            className="notification-button"
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell size={20} />
          </button>

          {/* SETTINGS */}

          <button
            type="button"
            className={`navbar-settings-button ${
              settingsOpen ? "active" : ""
            }`}
            onClick={toggleSettings}
            aria-label="Open settings"
            title="Settings"
          >
            <SettingsIcon size={20} />
          </button>

          {/* PROFILE */}

          <div className="study-user">
            <button
              type="button"
              className="study-profile-icon profile-initials"
              onClick={() => {
                setProfileOpen(true);
                setSettingsOpen(false);
                setPeriodOpen(false);
              }}
              aria-label="Open profile"
              title="View profile"
            >
              {initials || <CircleUserRound size={28} />}
            </button>

            <span className="study-user-name">
              {userName}
            </span>
          </div>

        </div>
      </header>

      {/* SETTINGS POPUP */}

      {settingsOpen && (
        <>
          <div
            className="navbar-settings-backdrop"
            onClick={() => setSettingsOpen(false)}
          />

          <div
            className="navbar-settings-popup"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="navbar-settings-header">
              <div>
                <h2>Settings</h2>
                <p>Customize your study experience.</p>
              </div>

              <button
                type="button"
                className="navbar-settings-close"
                onClick={() => setSettingsOpen(false)}
                aria-label="Close settings"
              >
                <X size={19} />
              </button>
            </div>

            <div className="navbar-settings-content">
              <Settings
                settings={settings}
                setSettings={setSettings}
              />
            </div>
          </div>
        </>
      )}

      {/* PROFILE POPUP */}

      {profileOpen && (
        <div
          className="popup-overlay profile-overlay"
          onClick={() => setProfileOpen(false)}
        >
          <div
            className="profile-popup profile-details-popup"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="popup-close"
              type="button"
              onClick={() => setProfileOpen(false)}
              aria-label="Close profile"
            >
              <X size={20} />
            </button>

            <div className="profile-popup-header">
              <div className="profile-popup-avatar profile-avatar-initials">
                {initials || <CircleUserRound size={45} />}
              </div>

              <h2>{userName}</h2>

              <p className="profile-subtitle">
                Welcome to your learning space!
              </p>

              <span className="profile-active-badge">
                <span className="profile-status-dot" />
                Active Account
              </span>
            </div>

            <div className="profile-details-divider" />

            <div className="profile-details-list">

              <div className="profile-detail-item">
                <div className="profile-detail-icon">
                  <UserRound size={19} />
                </div>
                <div>
                  <span>Full Name</span>
                  <strong>{userName}</strong>
                </div>
              </div>

              <div className="profile-detail-item">
                <div className="profile-detail-icon">
                  <Mail size={19} />
                </div>
                <div>
                  <span>Email Address</span>
                  <strong>{userEmail}</strong>
                </div>
              </div>

              <div className="profile-detail-item">
                <div className="profile-detail-icon">
                  <CalendarDays size={19} />
                </div>
                <div>
                  <span>Joined On</span>
                  <strong>{joinedDate}</strong>
                </div>
              </div>

              <div className="profile-detail-item">
                <div className="profile-detail-icon">
                  <ShieldCheck size={19} />
                </div>
                <div>
                  <span>Account Type</span>
                  <strong>Student Account</strong>
                </div>
              </div>

            </div>

            <button
              type="button"
              className="profile-logout-button"
              onClick={handleLogout}
            >
              <LogOut size={18} />
              Sign Out
            </button>

            <p className="profile-footer-text">
              Keep learning. Keep growing.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;
