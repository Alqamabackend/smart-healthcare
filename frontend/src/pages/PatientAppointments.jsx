
import { useEffect, useState } from "react";
import api from "../services/api";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Stethoscope,
  CheckCircle2,
  XCircle,
  CalendarCheck,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Trash2,
  History,
} from "lucide-react";

const PatientAppointments = ({ onBack }) => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState("ALL");
  const [cancellingId, setCancellingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [clearingHistory, setClearingHistory] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [expandedSummary, setExpandedSummary] = useState(null);

  const fetchAppointments = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const res = await api.get("/appointments/my");
      setAppointments(res.data.appointments || []);
    } catch (error) {
      console.error("Appointments fetch error:", error);
      setActionMessage(
        error.response?.data?.message || "Unable to load appointments."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCancel = async (appointmentId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmCancel) return;

    try {
      setCancellingId(appointmentId);
      setActionMessage("");

      await api.patch(`/appointments/${appointmentId}/cancel`);

      setAppointments((prev) =>
        prev.map((appointment) =>
          appointment.id === appointmentId
            ? { ...appointment, status: "CANCELLED" }
            : appointment
        )
      );

      setActionMessage("Appointment cancelled successfully.");
    } catch (error) {
      setActionMessage(
        error.response?.data?.message || "Unable to cancel appointment."
      );
    } finally {
      setCancellingId(null);
    }
  };

  // Permanently delete one completed/cancelled appointment
  const handleDelete = async (appointmentId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to permanently delete this appointment? This action cannot be undone."
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(appointmentId);
      setActionMessage("");

      await api.delete(`/appointments/${appointmentId}`);

      setAppointments((prev) =>
        prev.filter((appointment) => appointment.id !== appointmentId)
      );

      setActionMessage("Appointment deleted successfully.");
    } catch (error) {
      setActionMessage(
        error.response?.data?.message || "Unable to delete appointment."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Permanently clear completed and cancelled appointments only
  const handleClearHistory = async () => {
    const historyCount = appointments.filter(
      (appointment) =>
        appointment.status === "COMPLETED" ||
        appointment.status === "CANCELLED"
    ).length;

    if (historyCount === 0) {
      setActionMessage("No appointment history available to clear.");
      return;
    }

    const confirmClear = window.confirm(
      `Are you sure you want to permanently delete ${historyCount} completed/cancelled appointment(s)? Booked appointments will remain safe. This action cannot be undone.`
    );

    if (!confirmClear) return;

    try {
      setClearingHistory(true);
      setActionMessage("");

      const res = await api.delete("/appointments/clear-history");

      setAppointments((prev) =>
        prev.filter((appointment) => appointment.status === "BOOKED")
      );

      setActionMessage(
        res.data.message || "Appointment history cleared successfully."
      );
    } catch (error) {
      setActionMessage(
        error.response?.data?.message || "Unable to clear appointment history."
      );
    } finally {
      setClearingHistory(false);
    }
  };

  const filteredAppointments = appointments.filter((appointment) => {
    if (filter === "ALL") return true;
    return appointment.status === filter;
  });

  const getStatusStyle = (status) => {
    if (status === "BOOKED") {
      return "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300";
    }

    if (status === "COMPLETED") {
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300";
    }

    return "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300";
  };

  const getStatusCount = (status) => {
    if (status === "ALL") return appointments.length;

    return appointments.filter((a) => a.status === status).length;
  };

  const historyCount = appointments.filter(
    (appointment) =>
      appointment.status === "COMPLETED" ||
      appointment.status === "CANCELLED"
  ).length;

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  return (
    <div className="min-h-screen bg-slate-100 p-4 text-slate-800 sm:p-6 lg:p-8 dark:bg-gray-950 dark:text-white">
      <div className="mx-auto max-w-6xl">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-50 dark:border-gray-800 dark:bg-gray-900 dark:hover:bg-gray-800"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <div className="rounded-xl bg-teal-600 p-3 text-white shadow-lg shadow-teal-600/20">
                <CalendarDays size={25} />
              </div>

              <h1 className="text-2xl font-bold sm:text-3xl">
                My Appointments
              </h1>
            </div>

            <p className="text-sm text-slate-500 dark:text-slate-400">
              Manage and track your doctor appointments.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {historyCount > 0 && (
              <button
                type="button"
                onClick={handleClearHistory}
                disabled={clearingHistory || deletingId !== null}
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-300 dark:hover:bg-red-900/40"
              >
                <Trash2 size={17} />
                {clearingHistory ? "Clearing..." : "Clear History"}
              </button>
            )}

            <button
              onClick={() => fetchAppointments(true)}
              disabled={refreshing || clearingHistory || deletingId !== null}
              className="flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300">
              <CalendarDays size={23} />
            </div>

            <p className="text-sm text-slate-500 dark:text-slate-400">
              Total Appointments
            </p>

            <h2 className="mt-1 text-3xl font-bold">{appointments.length}</h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300">
              <CalendarCheck size={23} />
            </div>

            <p className="text-sm text-slate-500 dark:text-slate-400">
              Booked Appointments
            </p>

            <h2 className="mt-1 text-3xl font-bold">
              {getStatusCount("BOOKED")}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300">
              <CheckCircle2 size={23} />
            </div>

            <p className="text-sm text-slate-500 dark:text-slate-400">
              Completed Visits
            </p>

            <h2 className="mt-1 text-3xl font-bold">
              {getStatusCount("COMPLETED")}
            </h2>
          </div>
        </div>

        {/* Action Message */}
        {actionMessage && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm font-medium text-teal-700 dark:border-teal-800 dark:bg-teal-900/30 dark:text-teal-300">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{actionMessage}</p>
          </div>
        )}

        {/* Filters */}
        <div className="mb-6 flex flex-wrap gap-3">
          {["ALL", "BOOKED", "COMPLETED", "CANCELLED"].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                filter === status
                  ? "bg-teal-600 text-white shadow-md shadow-teal-600/20"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-gray-800 dark:bg-gray-900 dark:text-slate-300 dark:hover:bg-gray-800"
              }`}
            >
              {status === "ALL" ? "All" : status}
              <span className="ml-2 opacity-75">{getStatusCount(status)}</span>
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-gray-800 dark:bg-gray-900">
            <RefreshCw
              size={28}
              className="mx-auto mb-4 animate-spin text-teal-600"
            />
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Loading your appointments...
            </p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-gray-800 dark:bg-gray-900">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300">
              <History size={28} />
            </div>

            <h3 className="text-lg font-bold">No appointments found</h3>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              No appointments available in this category.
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
                {/* Doctor Details */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300">
                      <Stethoscope size={24} />
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white">
                        Dr. {(appointment.doctor?.user?.name || "Doctor").replace(
                          /^Dr\.?\s*/i,
                          ""
                        )}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {appointment.doctor?.specialization || "Specialist"}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Appointment ID: {appointment.id}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                      appointment.status
                    )}`}
                  >
                    {appointment.status}
                  </span>
                </div>

                {/* Date and Time */}
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 dark:bg-gray-800/70">
                    <CalendarDays size={20} className="text-teal-600" />

                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Appointment Date
                      </p>

                      <p className="mt-1 text-sm font-semibold">
                        {formatDate(appointment.appointmentDate)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 dark:bg-gray-800/70">
                    <Clock3 size={20} className="text-teal-600" />

                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Appointment Time
                      </p>

                      <p className="mt-1 text-sm font-semibold">
                        {formatTime(appointment.appointmentDate)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Symptoms and AI Summary */}
                {(appointment.patientSymptoms || appointment.aiSummary) && (
                  <div className="mt-5 space-y-4">
                    {appointment.patientSymptoms && (
                      <div className="rounded-xl bg-slate-50 p-4 dark:bg-gray-800/70">
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                          Reported Symptoms
                        </p>

                        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700 dark:text-slate-300">
                          {appointment.patientSymptoms}
                        </p>
                      </div>
                    )}

                    {appointment.aiSummary && (
                      <div className="overflow-hidden rounded-2xl border border-teal-200 dark:border-teal-800">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSummary(
                              expandedSummary === appointment.id
                                ? null
                                : appointment.id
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
                                AI Symptom Summary
                              </h3>

                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                AI-generated symptom overview
                              </p>
                            </div>
                          </div>

                          {expandedSummary === appointment.id ? (
                            <ChevronUp
                              size={20}
                              className="text-teal-700 dark:text-teal-300"
                            />
                          ) : (
                            <ChevronDown
                              size={20}
                              className="text-teal-700 dark:text-teal-300"
                            />
                          )}
                        </button>

                        {expandedSummary === appointment.id && (
                          <div className="whitespace-pre-line break-words bg-white p-5 text-sm leading-7 text-slate-700 dark:bg-gray-900 dark:text-slate-300">
                            {appointment.aiSummary
                              .replace(/\*\*/g, "")
                              .replace(/^\s*\*\s/gm, "• ")}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Appointment Actions */}
                <div className="mt-5 flex flex-wrap gap-3">
                  {/* BOOKED appointments can only be cancelled */}
                  {appointment.status === "BOOKED" && (
                    <button
                      disabled={
                        cancellingId === appointment.id ||
                        clearingHistory ||
                        deletingId !== null
                      }
                      onClick={() => handleCancel(appointment.id)}
                      className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-red-900/20 dark:hover:bg-red-900/40"
                    >
                      <XCircle size={17} />

                      {cancellingId === appointment.id
                        ? "Cancelling..."
                        : "Cancel Appointment"}
                    </button>
                  )}

                  {/* Only COMPLETED / CANCELLED appointments can be deleted */}
                  {(appointment.status === "COMPLETED" ||
                    appointment.status === "CANCELLED") && (
                    <button
                      type="button"
                      disabled={
                        deletingId === appointment.id ||
                        clearingHistory ||
                        cancellingId !== null
                      }
                      onClick={() => handleDelete(appointment.id)}
                      className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-red-900/20 dark:text-red-300 dark:hover:bg-red-900/40"
                    >
                      <Trash2 size={17} />

                      {deletingId === appointment.id
                        ? "Deleting..."
                        : "Delete Appointment"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientAppointments;
