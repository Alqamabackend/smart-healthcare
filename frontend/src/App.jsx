import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "./context/ThemeContext";
import api from "./services/api";
import { useEffect, useState } from "react";
import Login from "./pages/Login";
import Doctors from "./pages/Doctors";
import AIChat from "./pages/AIChat";

import {
  Activity,
  CalendarDays,
  Clock3,
  LayoutDashboard,
  MessageSquareText,
  Search,
  Settings,
  HeartPulse,
  Bell,
  ArrowUpRight,
  Plus,
  Stethoscope,
  Users,
  LogOut,
} from "lucide-react";

const appointments = [
  {
    doctor: "Dr. Sarah Mitchell",
    specialty: "Cardiologist",
    date: "Today, Dec 10",
    time: "10:30 AM",
    status: "Confirmed",
    initials: "SM",
    color: "bg-rose-100 text-rose-600",
  },
  {
    doctor: "Dr. James Wilson",
    specialty: "General Physician",
    date: "Dec 12, Friday",
    time: "02:00 PM",
    status: "Pending",
    initials: "JW",
    color: "bg-blue-100 text-blue-600",
  },
];

const stats = [
  {
    title: "Upcoming Appointments",
    value: "02",
    icon: CalendarDays,
    color: "bg-teal-50 text-teal-600",
  },
  {
    title: "Completed Visits",
    value: "12",
    icon: Activity,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Health Score",
    value: "92%",
    icon: HeartPulse,
    color: "bg-rose-50 text-rose-600",
  },
];

function App() {
  const { theme, toggleTheme } = useTheme();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activePage, setActivePage] = useState("dashboard");
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationLoading, setNotificationLoading] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
  };

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await api.get("/appointments/my");
        console.log("API DATA:", res.data);
        setAppointments(res.data.appointments || []);
      } catch (error) {
        console.error("API ERROR:", error.response?.data || error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [activePage]);

  const fetchNotifications = async () => {
    try {
      setNotificationLoading(true);

      const res = await api.get("/notifications/my");

      setNotifications(res.data.notifications || []);
    } catch (error) {
      console.error(
        "Notification Error:",
        error.response?.data || error.message,
      );
    } finally {
      setNotificationLoading(false);
    }
  };
  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />;
  }
  if (activePage === "doctors") {
    return <Doctors onBack={() => setActivePage("dashboard")} />;
  }
  if (activePage === "ai") {
    return <AIChat onBack={() => setActivePage("dashboard")} />;
  }
  return (
    <div className="min-h-screen bg-[#f7f9fc] text-slate-800">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-slate-200 bg-white p-6 transition-colors dark:border-slate-800 dark:bg-[#111827] lg:block">
        {/* Logo */}
        <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-600 text-white">
            <HeartPulse size={24} />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight dark:text-slate-100">
              MediCare
            </h1>
            <p className="text-xs text-slate-400">Smart Healthcare</p>
          </div>
        </div>

        {/* Main Menu */}
        <p className="mb-4 mt-10 text-xs font-semibold uppercase tracking-widest text-slate-400">
          Main Menu
        </p>

        <nav className="space-y-2">
          {/* Dashboard Active */}
          <button
            onClick={() => setActivePage("dashboard")}
            className="flex w-full items-center gap-3 rounded-xl bg-teal-50 px-4 py-3 font-medium text-teal-700 transition-colors dark:bg-teal-900/40 dark:text-teal-300"
          >
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          {/* Appointments */}
          <a className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-500 transition hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200">
            <CalendarDays size={19} />
            Appointments
          </a>

          {/* Find Doctors */}
          <button
            onClick={() => setActivePage("doctors")}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-slate-500 transition hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <Stethoscope size={19} />
            Find Doctors
          </button>

          {/* AI Assistant */}
          <button
            onClick={() => setActivePage("ai")}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-slate-500 transition hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <MessageSquareText size={19} />
            AI Assistant
          </button>

          {/* Settings */}
          <a className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-500 transition hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200">
            <Settings size={19} />
            Settings
          </a>
        </nav>

        {/* Health Card */}
        <div className="absolute bottom-6 left-6 right-6 rounded-2xl bg-teal-50 p-4 transition-colors dark:bg-teal-900/30">
          <HeartPulse
            className="mb-3 text-teal-600 dark:text-teal-400"
            size={25}
          />

          <p className="font-semibold text-slate-800 dark:text-slate-100">
            Your health matters
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
            Take care of yourself with smarter healthcare.
          </p>
        </div>
      </aside>

      <main className="lg:ml-64">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-5 py-4 backdrop-blur-xl sm:px-8">
          <div>
            <p className="text-xs text-slate-400">Patient Portal</p>
            <h2 className="font-semibold">My Dashboard</h2>
          </div>
          {showNotifications && (
            <div className="absolute right-20 top-20 z-50 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-gray-900">
              <h3 className="mb-4 font-bold dark:text-white">Notifications</h3>

              {notificationLoading ? (
                <p className="text-sm text-gray-500">
                  Loading notifications...
                </p>
              ) : notifications.length === 0 ? (
                <p className="text-sm text-gray-500">No notifications yet.</p>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="border-b border-gray-100 py-3 dark:border-gray-700"
                  >
                    <p className="text-sm dark:text-white">
                      {notification.message}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {new Date(notification.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
            >
              <LogOut size={17} />
              Logout
            </button>
            <button
              onClick={toggleTheme}
              className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50"
              aria-label="Toggle theme"
            >
              {theme === "light" ? <Moon size={19} /> : <Sun size={19} />}
            </button>

            {/* Notification */}

            <button
              onClick={() => {
                const nextState = !showNotifications;
                setShowNotifications(nextState);

                if (nextState) {
                  fetchNotifications();
                }
              }}
              className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50"
            >
              <Bell size={19} />
              {notifications.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white">
                  {notifications.length}
                </span>
              )}
            </button>

            {/* User Profile */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-100 font-semibold text-teal-700">
                A
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold">{user.name}</p>
                <p className="text-xs text-slate-400">{user.role}</p>
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl p-5 sm:p-8">
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-teal-700 via-teal-600 to-emerald-500 p-7 text-white sm:p-10"
          >
            <div className="relative z-10 max-w-xl">
              <p className="mb-3 text-sm font-medium text-teal-100">
                WELCOME BACK
              </p>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Your health, <br /> our priority.
              </h1>
              <p className="mt-4 max-w-md text-sm leading-6 text-teal-50">
                Manage appointments, connect with doctors and get smarter
                healthcare support with your AI assistant.
              </p>
              <button className="mt-6 flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-teal-700 transition hover:bg-teal-50">
                Book an Appointment
                <ArrowUpRight size={17} />
              </button>
            </div>

            <div className="absolute -right-12 -top-20 h-72 w-72 rounded-full border-[40px] border-white/10" />
            <div className="absolute -bottom-24 right-28 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
            <HeartPulse className="absolute bottom-10 right-12 hidden h-32 w-32 text-white/20 md:block" />
          </motion.section>

          <section className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map((stat, index) => {
              const Icon = stat.icon;

              return (
                <motion.div
                  key={stat.title}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-3 ${stat.color}`}>
                      <Icon size={22} />
                    </div>
                    <ArrowUpRight size={18} className="text-slate-300" />
                  </div>
                  <p className="mt-5 text-sm text-slate-500">{stat.title}</p>
                  <h3 className="mt-1 text-3xl font-bold tracking-tight">
                    {stat.value}
                  </h3>
                </motion.div>
              );
            })}
          </section>

          <section className="mt-8 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold">Upcoming Appointments</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    Stay on top of your health
                  </p>
                </div>
                <button className="text-sm font-semibold text-teal-600">
                  View All
                </button>
              </div>

              <div className="mt-6 space-y-4">
                {loading ? (
                  <p className="text-sm text-slate-400">
                    Loading appointments...
                  </p>
                ) : appointments.length === 0 ? (
                  <p className="text-sm text-slate-400">
                    No appointments found.
                  </p>
                ) : (
                  appointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-teal-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
                    >
                      <div>
                        <p className="font-semibold">
                          Dr. {appointment.doctor.user.name}
                        </p>
                        <p className="text-sm text-slate-400">
                          {appointment.doctor.specialization}
                        </p>
                      </div>

                      <div>
                        <p className="flex items-center gap-2 text-sm font-medium">
                          <CalendarDays size={15} className="text-teal-600" />
                          {new Date(
                            appointment.appointmentDate,
                          ).toLocaleDateString()}
                        </p>
                        <p className="mt-1 flex items-center gap-2 text-sm text-slate-400">
                          <Clock3 size={15} />
                          {new Date(
                            appointment.appointmentDate,
                          ).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>

                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                        {appointment.status}
                      </span>
                      {appointment.status === "BOOKED" && (
                        <button
                          onClick={async () => {
                            try {
                              await api.patch(
                                `/appointments/${appointment.id}/cancel`,
                              );

                              setAppointments((prev) =>
                                prev.map((item) =>
                                  item.id === appointment.id
                                    ? { ...item, status: "CANCELLED" }
                                    : item,
                                ),
                              );
                            } catch (error) {
                              console.error("Cancel failed:", error);
                            }
                          }}
                          className="rounded-xl bg-red-500 px-4 py-2 text-xs font-semibold text-white hover:bg-red-600"
                        >
                          Cancel Appointment
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                  <MessageSquareText size={22} />
                </div>
                <div>
                  <h3 className="font-bold">AI Health Assistant</h3>
                  <p className="text-xs text-slate-400">
                    Smart healthcare support
                  </p>
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-gradient-to-br from-violet-50 to-teal-50 p-5">
                <p className="text-sm font-semibold text-slate-700">
                  How can I help you today?
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Ask about appointments, hospital services or share symptoms to
                  prepare a summary for your doctor.
                </p>
              </div>

              <button className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700">
                <Plus size={17} />
                Start AI Conversation
              </button>

              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                <Users size={15} />
                AI support does not replace a medical professional.
              </div>
            </div>
          </section>

          <div className="mt-8 flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-5 text-sm text-slate-400">
            <span>Smart Healthcare Platform</span>
            <span className="flex items-center gap-2">
              <Search size={15} />
              Patient Portal
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
