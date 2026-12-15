
import { useEffect, useRef, useState } from "react";

import {
  Play,
  Pause,
  RotateCcw,
  Coffee,
  Clock,
  CheckCircle2,
  BookOpen
} from "lucide-react";

const STORAGE_KEY = "aiStudyFlowPomodoroTimer";
const TASK_FOCUS_KEY = "aiStudyFlowTaskFocusTime";

async function saveFocusSessionToDatabase(sessionData) {
  const token = localStorage.getItem("aiStudyFlowToken");

  if (!token) {
    throw new Error("Authentication token not found.");
  }

  const response = await fetch(
    "http://localhost:4000/api/focus-sessions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(sessionData)
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to save focus session.");
  }

  return data;
}

function playNotificationSound() {
  try {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    const audioContext = new AudioContextClass();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.frequency.value = 880;
    oscillator.type = "sine";

    gain.gain.setValueAtTime(0.2, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + 0.5
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.5);

    oscillator.onended = () => audioContext.close();
  } catch (error) {
    console.log("Notification sound unavailable:", error);
  }
}

function getSavedTimer(taskId, focusTime, breakTime) {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return null;

    const data = JSON.parse(saved);

    if (
      String(data.taskId) !== String(taskId) ||
      data.focusTime !== focusTime ||
      data.breakTime !== breakTime
    ) {
      return null;
    }

    let remaining = data.secondsLeft;

    if (data.isRunning && data.endAt) {
      remaining = Math.max(
        0,
        Math.ceil((data.endAt - Date.now()) / 1000)
      );
    }

    return {
      mode: data.mode === "break" ? "break" : "focus",
      secondsLeft: remaining,
      isRunning: Boolean(data.isRunning),
      endAt: data.endAt || null,
      sessionStartedAt: data.sessionStartedAt || null
    };
  } catch (error) {
    console.log("Timer restore error:", error);
    return null;
  }
}

function Pomodoro({
  tasks = [],
  selectedTaskId,
  completedSessions,
  setCompletedSessions,
  focusSeconds,
  setFocusSeconds,
  settings,
  onUpdateTask,
  onBack
}) {
  const selectedTask = tasks.find(
    task => String(task.id) === String(selectedTaskId)
  );

  const FOCUS_TIME =
    (Number(selectedTask?.plannedFocusMinutes) || 25) * 60;

  const BREAK_TIME =
    (Number(settings?.breakDuration) || 5) * 60;

  const [initialTimer] = useState(() =>
    selectedTaskId
      ? getSavedTimer(selectedTaskId, FOCUS_TIME, BREAK_TIME)
      : null
  );

  const [mode, setMode] = useState(
    initialTimer?.mode || "focus"
  );

  const [secondsLeft, setSecondsLeft] = useState(
    initialTimer?.secondsLeft ?? FOCUS_TIME
  );

  const [isRunning, setIsRunning] = useState(
    () => initialTimer?.isRunning ?? Boolean(selectedTaskId)
  );

  const [taskFocusTimes, setTaskFocusTimes] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(TASK_FOCUS_KEY) || "{}"
      );
    } catch {
      return {};
    }
  });

  const [completionError, setCompletionError] = useState("");
  const [sessionSaveError, setSessionSaveError] = useState("");

  const endTimeRef = useRef(initialTimer?.endAt || null);

  const lastRemainingRef = useRef(
    initialTimer?.secondsLeft ?? FOCUS_TIME
  );

  const completedTaskRef = useRef(false);
  const updateTaskRef = useRef(onUpdateTask);

  const sessionStartedAtRef = useRef(
    initialTimer?.sessionStartedAt || null
  );

  const sessionSavedRef = useRef(false);

  const timerCompletionHandledRef = useRef(false);

  useEffect(() => {
    updateTaskRef.current = onUpdateTask;
  }, [onUpdateTask]);

  useEffect(() => {
    localStorage.setItem(
      TASK_FOCUS_KEY,
      JSON.stringify(taskFocusTimes)
    );
  }, [taskFocusTimes]);

  const recordFocusTime = seconds => {
    if (mode !== "focus" || !selectedTaskId || seconds <= 0) {
      return;
    }

    setFocusSeconds(previous => previous + seconds);

    setTaskFocusTimes(previous => ({
      ...previous,
      [selectedTaskId]:
        (Number(previous[selectedTaskId]) || 0) + seconds
    }));
  };

  const completeSelectedTask = () => {
    if (completedTaskRef.current || !selectedTaskId) return;

    completedTaskRef.current = true;

    if (updateTaskRef.current) {
      Promise.resolve(
        updateTaskRef.current(selectedTaskId, {
          completed: true
        })
      ).catch(error => {
        completedTaskRef.current = false;

        setCompletionError(
          "Could not save task completion. Please check your connection."
        );

        console.error("Task completion error:", error);
      });
    }
  };

  // TIMER LOGIC
  useEffect(() => {
    if (!isRunning || !selectedTask) return;

    if (!endTimeRef.current) {
      endTimeRef.current = Date.now() + secondsLeft * 1000;
    }

    const timer = setInterval(() => {
      const remainingMilliseconds =
        endTimeRef.current - Date.now();

      const remainingSeconds = Math.max(
        0,
        Math.ceil(remainingMilliseconds / 1000)
      );

      const elapsedSeconds = Math.max(
        0,
        lastRemainingRef.current - remainingSeconds
      );

      if (mode === "focus" && elapsedSeconds > 0) {
        recordFocusTime(elapsedSeconds);
      }

      lastRemainingRef.current = remainingSeconds;

      setSecondsLeft(remainingSeconds);

      if (remainingMilliseconds > 0) return;

      if (timerCompletionHandledRef.current) return;

      timerCompletionHandledRef.current = true;

      clearInterval(timer);

      if (settings?.notifications !== false) {
        playNotificationSound();
      }

      if (mode === "focus") {
        // 1. Update completed session count.
        setCompletedSessions(previous => previous + 1);

        // 2. Save focus session to MongoDB.
        if (!sessionSavedRef.current) {
          sessionSavedRef.current = true;

          const completedAt = new Date().toISOString();

          const startedAt =
            sessionStartedAtRef.current ||
            new Date(
              Date.now() - FOCUS_TIME * 1000
            ).toISOString();

          saveFocusSessionToDatabase({
            taskId: selectedTask.id,
            taskTitle: selectedTask.title,
            subject: selectedTask.subject,
            durationSeconds: FOCUS_TIME,
            startedAt,
            completedAt
          })
            .then(() => {
              setSessionSaveError("");
            })
            .catch(error => {
              console.error("Focus session save error:", error);

              setSessionSaveError(
                "Focus session could not be saved: " + error.message
              );
            });
        }

        // 3. Mark selected task completed.
        completeSelectedTask();

        // 4. Prepare the break WITHOUT starting it.
        sessionStartedAtRef.current = null;
        sessionSavedRef.current = false;

        // Clear the old focus timer.
        endTimeRef.current = null;

        // Set the break duration.
        lastRemainingRef.current = BREAK_TIME;

        // Display 05:00.
        setSecondsLeft(BREAK_TIME);

        // Change to Break mode.
        setMode("break");

        // IMPORTANT: Keep the break paused.
        setIsRunning(false);

      } else {
        // BREAK COMPLETED.
        // Stop and wait for the user.

        endTimeRef.current = null;

        lastRemainingRef.current = 0;

        setSecondsLeft(0);
        setIsRunning(false);
      }
    }, 200);

    return () => clearInterval(timer);
  }, [
    isRunning,
    mode,
    selectedTaskId,
    FOCUS_TIME,
    BREAK_TIME,
    settings?.notifications,
    setCompletedSessions,
    setFocusSeconds
  ]);

  // SAVE TIMER STATE
  useEffect(() => {
    if (!selectedTaskId) return;

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        taskId: selectedTaskId,
        mode,
        secondsLeft,
        isRunning,
        endAt: isRunning ? endTimeRef.current : null,
        focusTime: FOCUS_TIME,
        breakTime: BREAK_TIME,
        sessionStartedAt: sessionStartedAtRef.current
      })
    );
  }, [
    selectedTaskId,
    mode,
    secondsLeft,
    isRunning,
    FOCUS_TIME,
    BREAK_TIME
  ]);

  // START BUTTON
  const startTimer = () => {
    if (!selectedTaskId || secondsLeft <= 0) return;

    if (mode === "focus" && !sessionStartedAtRef.current) {
      sessionStartedAtRef.current = new Date().toISOString();
      sessionSavedRef.current = false;
      completedTaskRef.current = false;
      setSessionSaveError("");
      setCompletionError("");
    }

    timerCompletionHandledRef.current = false;

    endTimeRef.current = Date.now() + secondsLeft * 1000;
    lastRemainingRef.current = secondsLeft;

    setIsRunning(true);
  };

  // PAUSE BUTTON
  const pauseTimer = () => {
    if (endTimeRef.current) {
      const remaining = Math.max(
        0,
        Math.ceil((endTimeRef.current - Date.now()) / 1000)
      );

      const elapsedSeconds = Math.max(
        0,
        lastRemainingRef.current - remaining
      );

      if (mode === "focus" && elapsedSeconds > 0) {
        recordFocusTime(elapsedSeconds);
      }

      setSecondsLeft(remaining);
      lastRemainingRef.current = remaining;
    }

    endTimeRef.current = null;
    setIsRunning(false);
  };

  // SWITCH FOCUS / BREAK
  const switchMode = nextMode => {
    if (mode === nextMode) return;

    if (isRunning) {
      pauseTimer();
    }

    const nextDuration =
      nextMode === "focus" ? FOCUS_TIME : BREAK_TIME;

    endTimeRef.current = null;
    lastRemainingRef.current = nextDuration;

    sessionStartedAtRef.current = null;
    sessionSavedRef.current = false;
    timerCompletionHandledRef.current = false;

    setSessionSaveError("");
    setMode(nextMode);
    setSecondsLeft(nextDuration);
    setIsRunning(false);
  };

  // RESET BUTTON
  const resetTimer = () => {
    const duration =
      mode === "focus" ? FOCUS_TIME : BREAK_TIME;

    endTimeRef.current = null;
    lastRemainingRef.current = duration;

    timerCompletionHandledRef.current = false;

    if (mode === "focus") {
      sessionStartedAtRef.current = null;
      sessionSavedRef.current = false;
    }

    setSessionSaveError("");
    setIsRunning(false);
    setSecondsLeft(duration);
  };

  const formatTime = seconds => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  const totalTime =
    mode === "focus" ? FOCUS_TIME : BREAK_TIME;

  const progress =
    totalTime > 0
      ? ((totalTime - secondsLeft) / totalTime) * 100
      : 0;

  const circumference = 2 * Math.PI * 100;

  const strokeOffset =
    circumference * (1 - progress / 100);

  const focusMinutes = Math.floor(
    (Number(focusSeconds) || 0) / 60
  );

  const selectedTaskSeconds = selectedTask
    ? Number(taskFocusTimes[selectedTask.id]) || 0
    : 0;

  const selectedTaskMinutes = Math.floor(
    selectedTaskSeconds / 60
  );

  if (!selectedTask) {
    return (
      <div className="pomodoro-page">
        <div className="pomodoro-main-card">
          <h2>No task selected</h2>
          <p>
            Go to your Dashboard or Schedule and select
            Start Focus on a pending task.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="pomodoro-page">
      <div className="pomodoro-heading">
        <h1>Focus Session</h1>
        <p>
          One task at a time. Stay focused and make progress.
        </p>
      </div>

      <div className="pomodoro-main-card">
        <div className="pomodoro-session-info">
          <label>
            <BookOpen size={18} />
            Your Current Task
          </label>

          <h3>{selectedTask.title}</h3>

          <p>
            Subject: <strong>{selectedTask.subject}</strong>
          </p>

          <p>
            Planned Focus:{" "}
            <strong>{FOCUS_TIME / 60} minutes</strong>
          </p>

          {selectedTask.completed && (
            <p>
              <CheckCircle2 size={16} />
              Task completed!
            </p>
          )}
        </div>

        <div className="pomodoro-mode-buttons">
          <button
            className={mode === "focus" ? "active" : ""}
            onClick={() => switchMode("focus")}
          >
            <Clock size={17} />
            Focus
          </button>

          <button
            className={mode === "break" ? "active" : ""}
            onClick={() => switchMode("break")}
          >
            <Coffee size={17} />
            Break
          </button>
        </div>

        <div className="pomodoro-timer-circle">
          <svg viewBox="0 0 220 220">
            <circle
              className="pomodoro-circle-background"
              cx="110"
              cy="110"
              r="100"
            />

            <circle
              className="pomodoro-circle-progress"
              cx="110"
              cy="110"
              r="100"
              strokeDasharray={circumference}
              strokeDashoffset={strokeOffset}
            />
          </svg>

          <div className="pomodoro-timer-content">
            <span>
              {mode === "focus" ? "FOCUS TIME" : "BREAK TIME"}
            </span>

            <h2>{formatTime(secondsLeft)}</h2>

            <p>
              {isRunning
                ? mode === "focus"
                  ? "Keep going!"
                  : "Relax and recharge!"
                : mode === "break" && secondsLeft === 0
                  ? "Break completed! Ready for your next focus?"
                  : mode === "break"
                    ? "Break ready. Click Start when you're ready."
                    : "Ready when you are"}
            </p>
          </div>
        </div>

        <div className="pomodoro-controls">
          {!isRunning ? (
            <button
              className="pomodoro-start-button"
              onClick={startTimer}
              disabled={secondsLeft <= 0}
            >
              <Play size={19} />
              Start
            </button>
          ) : (
            <button
              className="pomodoro-start-button"
              onClick={pauseTimer}
            >
              <Pause size={19} />
              Pause
            </button>
          )}

          <button
            className="pomodoro-reset-button"
            onClick={resetTimer}
            title="Reset timer"
          >
            <RotateCcw size={19} />
          </button>
        </div>

        {completionError && (
          <p className="pomodoro-error">
            {completionError}
          </p>
        )}

        {sessionSaveError && (
          <p className="pomodoro-error">
            {sessionSaveError}
          </p>
        )}

        <div className="pomodoro-session-info">
          <p>
            {mode === "focus"
              ? `${FOCUS_TIME / 60}-minute planned focus session`
              : `${BREAK_TIME / 60}-minute relaxation break`}
          </p>
        </div>
      </div>

      <div className="pomodoro-stats">
        <div className="pomodoro-stat-card">
          <div className="pomodoro-stat-icon">
            <CheckCircle2 size={23} />
          </div>
          <div>
            <p>Completed Sessions</p>
            <h2>{completedSessions}</h2>
          </div>
        </div>

        <div className="pomodoro-stat-card">
          <div className="pomodoro-stat-icon">
            <Clock size={23} />
          </div>
          <div>
            <p>Total Focus Duration</p>
            <h2>{focusMinutes} min</h2>
          </div>
        </div>

        <div className="pomodoro-stat-card">
          <div className="pomodoro-stat-icon">
            <BookOpen size={23} />
          </div>
          <div>
            <p>Selected Task Study Time</p>
            <h2>{selectedTaskMinutes} min</h2>
          </div>
        </div>
      </div>

      <div className="pomodoro-tip">
        <h3>Study Tip</h3>
        <p>
          Complete your planned focus session to automatically
          mark this task as completed.
        </p>
      </div>
    </div>
  );
}

export default Pomodoro;
