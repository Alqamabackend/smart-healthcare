import { useState, useEffect } from "react";
import api from "../services/api";
import socket from "../services/socket";
import {
  LogOut,
  Bell,
  CalendarDays,
  Clock,
  UserRound,
  Stethoscope,
  ChevronDown,
  ChevronUp,
  Search,
  CheckCircle,
  XCircle,
  ClipboardList,
} from "lucide-react";

const DoctorDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newAppointmentAlert, setNewAppointmentAlert] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [updatingId, setUpdatingId] = useState(null);
  const [actionMessage, setActionMessage] = useState("");
  const [expandedSummary, setExpandedSummary] = useState(null);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.reload();
  };

  const fetchAppointments = async () => {
    try {
      const res = await api.get("/appointments/doctor/my");
      setAppointments(res.data.appointments || []);
    } catch (error) {
      console.error("Doctor appointments error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();

    socket.auth = {
      token: localStorage.getItem("token"),
    };

    socket.connect();

    const handleNewAppointment = () => {
      setNewAppointmentAlert("New appointment received!");
      fetchAppointments();
    };

    const handleAppointmentCancelled = () => {
      setNewAppointmentAlert("An appointment has been cancelled.");
      fetchAppointments();
    };

    socket.on("new-appointment", handleNewAppointment);
    socket.on("appointment-cancelled", handleAppointmentCancelled);

    return () => {
      socket.off("new-appointment", handleNewAppointment);
      socket.off("appointment-cancelled", handleAppointmentCancelled);
      socket.disconnect();
    };
  }, []);

  const updateAppointmentStatus = async (appointmentId, status) => {
    try {
      setUpdatingId(appointmentId);
      setActionMessage("");

      await api.patch(`/appointments/${appointmentId}/status`, {
        status,
      });

      setAppointments((prev) =>
        prev.map((item) =>
          item.id === appointmentId ? { ...item, status } : item,
        ),
      );

      setActionMessage(
        status === "COMPLETED"
          ? "Appointment marked as completed successfully."
          : "Appointment cancelled successfully.",
      );
    } catch (error) {
      setActionMessage(
        error.response?.data?.message || "Failed to update appointment.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredAppointments = appointments
    .filter((appointment) =>
      (appointment.patient?.name || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
    )
    .filter(
      (appointment) =>
        statusFilter === "ALL" || appointment.status === statusFilter,
    );

  const getStatusStyle = (status) => {
    if (status === "BOOKED") {
      return "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300";
    }

    if (status === "COMPLETED") {
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300";
    }

    return "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300";
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-6 lg:p-8 dark:bg-gray-950">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <div className="rounded-xl bg-teal-600 p-3 text-white shadow-lg shadow-teal-600/20">
                <Stethoscope size={25} />
              </div>

              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                Doctor Dashboard
              </h1>
            </div>

            <p className="text-sm text-slate-500 dark:text-slate-400">
              Manage appointments and patient visits.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>

        {/* Realtime Alert */}
        {newAppointmentAlert && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-teal-200 bg-teal-50 p-4 text-teal-700 dark:border-teal-800 dark:bg-teal-900/30 dark:text-teal-300">
            <Bell size={20} />

            <p className="text-sm font-semibold">{newAppointmentAlert}</p>

            <button
              onClick={() => setNewAppointmentAlert("")}
              className="ml-auto text-sm underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Success / Error Message */}
        {actionMessage && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-700 dark:border-teal-800 dark:bg-teal-900/30 dark:text-teal-300">
            <CheckCircle size={18} />
            {actionMessage}
          </div>
        )}

        {/* Search and Filter */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search patient by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-gray-800 dark:bg-gray-900 dark:text-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-teal-500 dark:border-gray-800 dark:bg-gray-900 dark:text-white"
          >
            <option value="ALL">All Appointments</option>
            <option value="BOOKED">Booked</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {/* Appointment Count */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-800 dark:text-white">
            <ClipboardList size={20} className="text-teal-600" />
            Patient Appointments
          </h2>

          <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
            {filteredAppointments.length} found
          </span>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
            <p className="text-slate-500 dark:text-slate-400">
              Loading appointments...
            </p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-gray-800 dark:bg-gray-900">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300">
              <CalendarDays size={26} />
            </div>

            <h3 className="mb-2 text-lg font-bold text-slate-800 dark:text-white">
              No appointments found
            </h3>

            <p className="text-sm text-slate-500 dark:text-slate-400">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          /* Appointment Cards */
          <div className="grid gap-5">
            {filteredAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg sm:p-6 dark:border-gray-800 dark:bg-gray-900"
              >
                {/* Patient Header */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
                      <UserRound size={23} />
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white">
                        {appointment.patient?.name || "Patient"}
                      </h3>

                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Appointment ID: {appointment.id}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(appointment.status)}`}
                  >
                    {appointment.status}
                  </span>
                </div>

                {/* Date and Time */}
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-gray-800/70">
                    <CalendarDays size={19} className="text-teal-600" />

                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Appointment Date
                      </p>

                      <p className="text-sm font-semibold text-slate-800 dark:text-white">
                        {new Date(
                          appointment.appointmentDate,
                        ).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-gray-800/70">
                    <Clock size={19} className="text-teal-600" />

                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Appointment Time
                      </p>

                      <p className="text-sm font-semibold text-slate-800 dark:text-white">
                        {new Date(
                          appointment.appointmentDate,
                        ).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Patient Symptoms */}
                <div className="mt-5">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Reported Symptoms
                  </p>

                  <p className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700 dark:bg-gray-800/70 dark:text-slate-300">
                    {appointment.patientSymptoms || "No symptoms provided."}
                  </p>
                </div>

                {/* AI Summary Collapsible */}
                <div className="mt-5 overflow-hidden rounded-2xl border border-teal-200 dark:border-teal-800">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedSummary(
                        expandedSummary === appointment.id
                          ? null
                          : appointment.id,
                      )
                    }
                    className="flex w-full items-center justify-between gap-3 bg-teal-50/70 p-4 text-left transition hover:bg-teal-100/70 dark:bg-teal-950/30 dark:hover:bg-teal-950/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-teal-100 p-2 dark:bg-teal-900">
                        <Stethoscope
                          size={20}
                          className="text-teal-700 dark:text-teal-300"
                        />
                      </div>

                      <div>
                        <h3 className="font-bold text-teal-800 dark:text-teal-300">
                          AI Patient Summary
                        </h3>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          AI-generated clinical overview
                        </p>
                      </div>
                    </div>

                    {expandedSummary === appointment.id ? (
                      <ChevronUp size={20} className="text-teal-700 dark:text-teal-300" />
                    ) : (
                      <ChevronDown size={20} className="text-teal-700 dark:text-teal-300" />
                    )}
                  </button>

                  {expandedSummary === appointment.id && (
                    <div className="whitespace-pre-line break-words bg-white p-5 text-sm leading-7 text-slate-700 dark:bg-gray-900 dark:text-slate-300">
                      {appointment.aiSummary
                        ? appointment.aiSummary
                            .replace(/\*\*/g, "")
                            .replace(/^\s*\*\s/gm, "• ")
                        : "AI summary not available."}
                    </div>
                  )}
                </div>

                {/* Actions */}
                {appointment.status === "BOOKED" && (
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      disabled={updatingId === appointment.id}
                      onClick={() =>
                        updateAppointmentStatus(
                          appointment.id,
                          "COMPLETED",
                        )
                      }
                      className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <CheckCircle size={17} />

                      {updatingId === appointment.id
                        ? "Updating..."
                        : "Mark Completed"}
                    </button>

                    <button
                      disabled={updatingId === appointment.id}
                      onClick={() =>
                        updateAppointmentStatus(
                          appointment.id,
                          "CANCELLED",
                        )
                      }
                      className="flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <XCircle size={17} />

                      {updatingId === appointment.id
                        ? "Updating..."
                        : "Cancel Appointment"}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;