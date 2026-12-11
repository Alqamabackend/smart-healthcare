
import { useState } from "react";
import {
  UserRound,
  Bell,
  ShieldCheck,
  Palette,
  HeartPulse,
  Moon,
  Sun,
  Save,
} from "lucide-react";

const Settings = ({ theme, toggleTheme }) => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [notifications, setNotifications] = useState(true);
  const [reminders, setReminders] = useState(true);

  const isDark = theme === "dark";

  const sections = [
    {
      title: "Account Information",
      description: "Your personal account details",
      icon: UserRound,
    },
    {
      title: "Notifications",
      description: "Manage appointment alerts and reminders",
      icon: Bell,
    },
    {
      title: "Appearance",
      description: "Customize your dashboard experience",
      icon: Palette,
    },
    {
      title: "Security & Privacy",
      description: "Your account security and privacy",
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-teal-600">
          PERSONAL PREFERENCES
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-800 dark:text-white">
          Settings
        </h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Manage your account and personalize your healthcare experience.
        </p>
      </div>

      {/* Profile Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-100 text-2xl font-bold text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
            {(user.name || user.email || "P").charAt(0).toUpperCase()}
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">
              {user.name || "Healthcare User"}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {user.email || "Account email"}
            </p>
            <span className="mt-2 inline-block rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
              {user.role || "PATIENT"}
            </span>
          </div>
        </div>
      </section>

      {/* Settings Sections */}
      <div className="grid gap-5 lg:grid-cols-2">
        {sections.map((section) => {
          const Icon = section.icon;

          return (
            <section
              key={section.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-teal-50 p-3 text-teal-600 dark:bg-teal-900/40 dark:text-teal-300">
                  <Icon size={22} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-800 dark:text-white">
                    {section.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {section.description}
                  </p>
                </div>
              </div>

              {section.title === "Notifications" && (
                <div className="space-y-4">
                  <label className="flex items-center justify-between gap-4">
                    <span className="text-sm text-slate-700 dark:text-slate-300">
                      Appointment notifications
                    </span>
                    <input
                      type="checkbox"
                      checked={notifications}
                      onChange={(e) => setNotifications(e.target.checked)}
                      className="h-4 w-4 accent-teal-600"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-4">
                    <span className="text-sm text-slate-700 dark:text-slate-300">
                      Appointment reminders
                    </span>
                    <input
                      type="checkbox"
                      checked={reminders}
                      onChange={(e) => setReminders(e.target.checked)}
                      className="h-4 w-4 accent-teal-600"
                    />
                  </label>
                </div>
              )}

              {section.title === "Appearance" && (
                <button
                  onClick={toggleTheme}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 p-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <span className="flex items-center gap-3">
                    {isDark ? <Moon size={18} /> : <Sun size={18} />}
                    {isDark ? "Dark Mode" : "Light Mode"}
                  </span>
                  <span className="text-teal-600">Change Theme</span>
                </button>
              )}

              {section.title === "Security & Privacy" && (
                <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                  <ShieldCheck className="text-teal-600" size={20} />
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Your account uses secure authentication.
                  </p>
                </div>
              )}

              {section.title === "Account Information" && (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Your profile information is managed by your healthcare account.
                </p>
              )}
            </section>
          );
        })}
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-teal-100 bg-teal-50 p-5 dark:border-teal-900/40 dark:bg-teal-900/20">
        <HeartPulse className="text-teal-600 dark:text-teal-400" size={25} />
        <div>
          <h3 className="font-semibold text-teal-800 dark:text-teal-300">
            Your health matters
          </h3>
          <p className="text-sm text-teal-700 dark:text-teal-400">
            Smart Healthcare helps you manage your healthcare journey.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Settings;
