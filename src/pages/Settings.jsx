
import {
  Settings as SettingsIcon,
  Sun,
  Moon,
  Bell,
  Clock,
  Save
} from "lucide-react";

function Settings({ settings, setSettings }) {

  const updateSetting = (key, value) => {
    setSettings(previous => ({
      ...previous,
      [key]: value
    }));
  };

  return (
    <div className="settings-page">

      <div className="settings-heading">
        <h1>Settings</h1>
        <p>Customize your AI-StudyFlow experience.</p>
      </div>

      {/* Appearance */}

      <div className="settings-card">

        <div className="settings-card-heading">
          <SettingsIcon size={22} />

          <div>
            <h3>Appearance</h3>
            <p>Choose your preferred theme.</p>
          </div>
        </div>

        <div className="settings-option">
          <span>
            <Sun size={18} />
            Light Mode
          </span>

          <input
            type="radio"
            name="theme"
            checked={settings.theme === "light"}
            onChange={() => updateSetting("theme", "light")}
          />
        </div>

        <div className="settings-option">
          <span>
            <Moon size={18} />
            Dark Mode
          </span>

          <input
            type="radio"
            name="theme"
            checked={settings.theme === "dark"}
            onChange={() => updateSetting("theme", "dark")}
          />
        </div>

      </div>

      {/* Notifications */}

      <div className="settings-card">

        <div className="settings-card-heading">
          <Bell size={22} />

          <div>
            <h3>Notifications</h3>
            <p>Manage your study reminders.</p>
          </div>
        </div>

        <div className="settings-option">

          <div>
            <strong>Study Notifications</strong>
            <p>Enable or disable study reminders.</p>
          </div>

          <input
            type="checkbox"
            checked={settings.notifications}
            onChange={event =>
              updateSetting("notifications", event.target.checked)
            }
          />

        </div>

      </div>

      {/* Pomodoro Preferences */}

      <div className="settings-card">

        <div className="settings-card-heading">
          <Clock size={22} />

          <div>
            <h3>Pomodoro Preferences</h3>
            <p>Customize your focus and break duration.</p>
          </div>
        </div>

        <div className="settings-option">

          <label htmlFor="studyDuration">
            Focus Duration (minutes)
          </label>

          <input
            id="studyDuration"
            type="number"
            min="1"
            max="120"
            value={settings.studyDuration}
            onChange={event =>
              updateSetting(
                "studyDuration",
                event.target.value === ""
                  ? ""
                  : Math.max(1, Math.min(120, Number(event.target.value)))
              )
            }
            onBlur={() => {
              if (!settings.studyDuration) {
                updateSetting("studyDuration", 25);
              }
            }}
          />

        </div>

        <div className="settings-option">

          <label htmlFor="breakDuration">
            Break Duration (minutes)
          </label>

          <input
            id="breakDuration"
            type="number"
            min="1"
            max="60"
            value={settings.breakDuration}
            onChange={event =>
              updateSetting(
                "breakDuration",
                event.target.value === ""
                  ? ""
                  : Math.max(1, Math.min(60, Number(event.target.value)))
              )
            }
            onBlur={() => {
              if (!settings.breakDuration) {
                updateSetting("breakDuration", 5);
              }
            }}
          />

        </div>

      </div>

      <div className="settings-saved">
        <Save size={17} />
        Settings are saved automatically.
      </div>

    </div>
  );
}

export default Settings;
