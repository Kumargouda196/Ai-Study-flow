
import {
  useEffect,
  useRef,
  useState
} from "react";

import {
  Trophy,
  Star,
  Target,
  Award,
  Flame,
  Lock,
  CheckCircle2,
  Clock,
  X
} from "lucide-react";

function Achievements({ tasks = [] }) {

  const [popupAchievement, setPopupAchievement] = useState(null);

  const seenAchievements = useRef(null);

  // Count completed and pending tasks
  const completedTasks = tasks.filter(
    (task) => task.completed === true
  ).length;

  const pendingTasks = tasks.length - completedTasks;

  // Calculate overall completion percentage
  const completionPercentage = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;

  // Achievement milestones
  const achievements = [
    {
      id: 1,
      title: "First Step",
      description: "Complete your first study task.",
      target: 1,
      icon: Star
    },
    {
      id: 2,
      title: "Getting Started",
      description: "Complete 5 study tasks.",
      target: 5,
      icon: Target
    },
    {
      id: 3,
      title: "Learning Champion",
      description: "Complete 10 study tasks.",
      target: 10,
      icon: Award
    },
    {
      id: 4,
      title: "Study Master",
      description: "Complete 25 study tasks.",
      target: 25,
      icon: Trophy
    },
    {
      id: 5,
      title: "Productivity Legend",
      description: "Complete 50 study tasks.",
      target: 50,
      icon: Flame
    }
  ];

  // Detect newly unlocked achievements
  useEffect(() => {

    // On first load, remember already unlocked achievements.
    // This prevents old achievements from showing as new.
    if (seenAchievements.current === null) {

      seenAchievements.current = new Set(
        achievements
          .filter((item) => completedTasks >= item.target)
          .map((item) => item.id)
      );

      return;
    }

    // Find achievements unlocked by the latest task completion.
    const newlyUnlocked = achievements.filter(
      (item) =>
        completedTasks >= item.target &&
        !seenAchievements.current.has(item.id)
    );

    if (newlyUnlocked.length > 0) {

      const latestAchievement = newlyUnlocked[0];

      setPopupAchievement(latestAchievement);

      newlyUnlocked.forEach((item) => {
        seenAchievements.current.add(item.id);
      });
    }

  }, [completedTasks]);

  // Count unlocked achievements
  const unlockedCount = achievements.filter(
    (item) => completedTasks >= item.target
  ).length;

  // Find the next achievement
  const nextAchievement = achievements.find(
    (item) => completedTasks < item.target
  );

  const nextProgress = nextAchievement
    ? Math.min(
        100,
        Math.round(
          (completedTasks / nextAchievement.target) * 100
        )
      )
    : 100;

  return (
    <div className="achievements-page">

      {/* Achievement Unlock Popup */}
      {popupAchievement && (
        <div
          style={{
            position: "fixed",
            top: "25px",
            right: "25px",
            zIndex: 9999,
            width: "320px",
            maxWidth: "calc(100vw - 40px)",
            padding: "20px",
            borderRadius: "16px",
            background: "#ffffff",
            color: "#26352b",
            boxShadow: "0 10px 35px rgba(0,0,0,0.20)",
            border: "1px solid #dce9dc"
          }}
        >

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px"
              }}
            >
              <Trophy size={27} color="#d49a27" />

              <strong>Achievement Unlocked!</strong>
            </div>

            <button
              onClick={() => setPopupAchievement(null)}
              aria-label="Close achievement notification"
              style={{
                border: "none",
                background: "transparent",
                cursor: "pointer",
                color: "#555"
              }}
            >
              <X size={20} />
            </button>
          </div>

          <div style={{ marginTop: "15px" }}>

            <h3 style={{ margin: "0 0 6px" }}>
              {popupAchievement.title}
            </h3>

            <p style={{ margin: 0, fontSize: "14px" }}>
              {popupAchievement.description}
            </p>

            <p
              style={{
                marginTop: "12px",
                marginBottom: 0,
                fontWeight: "600",
                color: "#477c50"
              }}
            >
              Great work! Keep learning!
            </p>

          </div>

        </div>
      )}

      {/* Page Heading */}
      <div className="achievements-heading">
        <div>
          <h1>My Achievements</h1>
          <p>
            Celebrate your learning progress and milestones.
          </p>
        </div>
      </div>

      {/* Achievement Summary */}
      <div className="achievement-summary">

        <div className="achievement-summary-card">
          <div className="achievement-icon">
            <CheckCircle2 size={23} />
          </div>
          <div>
            <p>Completed Tasks</p>
            <h2>{completedTasks}</h2>
          </div>
        </div>

        <div className="achievement-summary-card">
          <div className="achievement-icon">
            <Clock size={23} />
          </div>
          <div>
            <p>Pending Tasks</p>
            <h2>{pendingTasks}</h2>
          </div>
        </div>

        <div className="achievement-summary-card">
          <div className="achievement-icon">
            <Trophy size={23} />
          </div>
          <div>
            <p>Unlocked Achievements</p>
            <h2>
              {unlockedCount}/{achievements.length}
            </h2>
          </div>
        </div>

        <div className="achievement-summary-card">
          <div className="achievement-icon">
            <Target size={23} />
          </div>
          <div>
            <p>Task Completion</p>
            <h2>{completionPercentage}%</h2>
          </div>
        </div>

      </div>

      {/* Next Achievement */}
      <div className="next-achievement-card">

        <div className="next-achievement-info">
          <div className="achievement-icon">
            <Trophy size={25} />
          </div>

          <div>
            <h2>
              {nextAchievement
                ? "Your Next Achievement"
                : "All Achievements Unlocked!"}
            </h2>

            <p>
              {nextAchievement
                ? `${nextAchievement.target - completedTasks} more tasks to unlock ${nextAchievement.title}.`
                : "Amazing work! You have completed every milestone."}
            </p>
          </div>
        </div>

        <div className="achievement-progress-track">
          <div
            className="achievement-progress-fill"
            style={{ width: `${nextProgress}%` }}
          />
        </div>

        <span>{nextProgress}% completed</span>

      </div>

      {/* Achievement Collection */}
      <div className="achievements-section-heading">
        <div>
          <h2>Achievement Collection</h2>
          <p>
            Complete study tasks to unlock rewards.
          </p>
        </div>
      </div>

      <div className="achievements-grid">

        {achievements.map((item) => {

          const unlocked = completedTasks >= item.target;

          const Icon = item.icon;

          const individualProgress = Math.min(
            100,
            Math.round(
              (completedTasks / item.target) * 100
            )
          );

          return (
            <div
              className={`achievement-card ${
                unlocked ? "unlocked" : "locked"
              }`}
              key={item.id}
            >

              <div className="achievement-card-top">

                <div className="achievement-badge">
                  <Icon size={29} />
                </div>

                {unlocked ? (
                  <span className="achievement-status">
                    <CheckCircle2 size={14} />
                    Unlocked
                  </span>
                ) : (
                  <span className="achievement-status locked-status">
                    <Lock size={13} />
                    Locked
                  </span>
                )}

              </div>

              <h3>{item.title}</h3>

              <p>{item.description}</p>

              <div className="achievement-card-progress">

                <div className="achievement-progress-track">
                  <div
                    className="achievement-progress-fill"
                    style={{
                      width: `${individualProgress}%`
                    }}
                  />
                </div>

                <span>
                  {Math.min(completedTasks, item.target)}/{item.target}
                </span>

              </div>

            </div>
          );
        })}

      </div>

    </div>
  );
}

export default Achievements;
