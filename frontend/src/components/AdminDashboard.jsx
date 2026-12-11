
import { useEffect, useState } from "react";
import api from "../services/api";
import {
  LogOut,
  Users,
  Stethoscope,
  CalendarDays,
  Search,
  Trash2,
  ShieldCheck,
  ShieldOff,
} from "lucide-react";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctorSearch, setDoctorSearch] = useState("");
  const [patientSearch, setPatientSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingDoctorId, setUpdatingDoctorId] = useState(null);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.reload();
  };

  const fetchDashboard = async () => {
    try {
      const [
        statsRes,
        appointmentsRes,
        doctorsRes,
        patientsRes,
      ] = await Promise.all([
        api.get("/admin/dashboard"),
        api.get("/admin/appointments"),
        api.get("/admin/doctors"),
        api.get("/admin/patients"),
      ]);

      setStats(statsRes.data.stats || statsRes.data);
      setAppointments(appointmentsRes.data.appointments || []);
      setDoctors(doctorsRes.data.doctors || []);
      setPatients(patientsRes.data.patients || []);
    } catch (error) {
      console.error("Admin dashboard error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleDeleteDoctor = async (doctorId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this doctor?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/admin/doctors/${doctorId}`);

      setDoctors((prev) =>
        prev.filter((doctor) => doctor.id !== doctorId)
      );

      setStats((prev) =>
        prev
          ? {
              ...prev,
              totalDoctors: Math.max(
                0,
                (prev.totalDoctors || 0) - 1
              ),
            }
          : prev
      );

      alert("Doctor deleted successfully.");
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to delete doctor. Check existing appointments."
      );
    }
  };

  // Activate or deactivate doctor
  const handleToggleDoctorStatus = async (doctor) => {
    const nextStatus = !doctor.isActive;

    const action = nextStatus ? "activate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this doctor?`
    );

    if (!confirmed) return;

    try {
      setUpdatingDoctorId(doctor.id);

      const response = await api.patch(
        `/admin/doctors/${doctor.id}/status`,
        {
          isActive: nextStatus,
        }
      );

      setDoctors((prev) =>
        prev.map((item) =>
          item.id === doctor.id
            ? {
                ...item,
                isActive:
                  response.data.doctor?.isActive ?? nextStatus,
              }
            : item
        )
      );

      alert(
        nextStatus
          ? "Doctor activated successfully."
          : "Doctor deactivated successfully."
      );
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to update doctor status."
      );
    } finally {
      setUpdatingDoctorId(null);
    }
  };

  const filteredDoctors = doctors.filter((doctor) => {
    const name = doctor.user?.name || doctor.name || "";
    const email = doctor.user?.email || doctor.email || "";
    const specialization = doctor.specialization || "";

    const search = doctorSearch.toLowerCase();

    return (
      name.toLowerCase().includes(search) ||
      email.toLowerCase().includes(search) ||
      specialization.toLowerCase().includes(search)
    );
  });

  const filteredPatients = patients.filter((patient) => {
    const name = patient.name || "";
    const email = patient.email || "";
    const search = patientSearch.toLowerCase();

    return (
      name.toLowerCase().includes(search) ||
      email.toLowerCase().includes(search)
    );
  });

  if (loading) {
    return (
      <div className="p-8 dark:bg-gray-950 dark:text-white">
        Loading Admin Dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-5 sm:p-8 dark:bg-gray-950">

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold dark:text-white">
            Admin Dashboard
          </h1>
          <p className="mt-2 text-slate-500">
            Manage patients, doctors and appointments.
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600"
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl bg-white p-6 shadow dark:bg-gray-900">
          <Users className="mb-3 text-teal-500" />
          <p className="text-sm text-slate-500">Total Patients</p>
          <h2 className="mt-2 text-3xl font-bold dark:text-white">
            {stats?.totalPatients ?? 0}
          </h2>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow dark:bg-gray-900">
          <Stethoscope className="mb-3 text-blue-500" />
          <p className="text-sm text-slate-500">Total Doctors</p>
          <h2 className="mt-2 text-3xl font-bold dark:text-white">
            {stats?.totalDoctors ?? 0}
          </h2>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow dark:bg-gray-900">
          <CalendarDays className="mb-3 text-purple-500" />
          <p className="text-sm text-slate-500">Total Appointments</p>
          <h2 className="mt-2 text-3xl font-bold dark:text-white">
            {stats?.totalAppointments ?? 0}
          </h2>
        </div>
      </div>

      {/* Doctors */}
      <div className="mb-8 rounded-2xl bg-white p-6 shadow dark:bg-gray-900">
        <h2 className="mb-5 text-xl font-bold dark:text-white">
          All Doctors
        </h2>

        <div className="relative mb-5">
          <Search
            size={18}
            className="absolute left-3 top-3 text-slate-400"
          />
          <input
            value={doctorSearch}
            onChange={(e) => setDoctorSearch(e.target.value)}
            placeholder="Search doctors by name, email or specialization..."
            className="w-full rounded-xl border border-slate-200 bg-transparent py-2.5 pl-10 pr-4 outline-none focus:border-teal-500 dark:border-slate-700 dark:text-white"
          />
        </div>

        {filteredDoctors.length === 0 ? (
          <p className="text-slate-500">No doctors found.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredDoctors.map((doctor) => (
              <div
                key={doctor.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center dark:border-slate-700"
              >
                <div>
                  <p className="font-semibold dark:text-white">
                    {doctor.user?.name || doctor.name || "Doctor"}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {doctor.specialization || "General"}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {doctor.user?.email || doctor.email || ""}
                  </p>

                  <span
                    className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                      doctor.isActive
                        ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400"
                        : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400"
                    }`}
                  >
                    {doctor.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleToggleDoctorStatus(doctor)}
                    disabled={updatingDoctorId === doctor.id}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                      doctor.isActive
                        ? "bg-orange-500 hover:bg-orange-600"
                        : "bg-green-600 hover:bg-green-700"
                    }`}
                    title={
                      doctor.isActive
                        ? "Deactivate Doctor"
                        : "Activate Doctor"
                    }
                  >
                    {doctor.isActive ? (
                      <ShieldOff size={16} />
                    ) : (
                      <ShieldCheck size={16} />
                    )}

                    {updatingDoctorId === doctor.id
                      ? "Updating..."
                      : doctor.isActive
                      ? "Deactivate"
                      : "Activate"}
                  </button>

                  <button
                    onClick={() => handleDeleteDoctor(doctor.id)}
                    className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 dark:bg-red-950"
                    title="Delete Doctor"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Patients */}
      <div className="mb-8 rounded-2xl bg-white p-6 shadow dark:bg-gray-900">
        <h2 className="mb-5 text-xl font-bold dark:text-white">
          All Patients
        </h2>

        <div className="relative mb-5">
          <Search
            size={18}
            className="absolute left-3 top-3 text-slate-400"
          />
          <input
            value={patientSearch}
            onChange={(e) => setPatientSearch(e.target.value)}
            placeholder="Search patients by name or email..."
            className="w-full rounded-xl border border-slate-200 bg-transparent py-2.5 pl-10 pr-4 outline-none focus:border-teal-500 dark:border-slate-700 dark:text-white"
          />
        </div>

        {filteredPatients.length === 0 ? (
          <p className="text-slate-500">No patients found.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredPatients.map((patient) => (
              <div
                key={patient.id}
                className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"
              >
                <p className="font-semibold dark:text-white">
                  {patient.name || "Patient"}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {patient.email || "Email not available"}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Appointments */}
      <div className="rounded-2xl bg-white p-6 shadow dark:bg-gray-900">
        <h2 className="mb-6 text-xl font-bold dark:text-white">
          All Appointments
        </h2>

        {appointments.length === 0 ? (
          <p className="text-slate-500">
            No appointments found.
          </p>
        ) : (
          appointments.map((appointment) => (
            <div
              key={appointment.id}
              className="mb-4 rounded-xl border border-slate-200 p-4 dark:border-slate-700"
            >
              <p className="font-semibold dark:text-white">
                Patient: {appointment.patient?.name || "Unknown"}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Doctor: {appointment.doctor?.user?.name || "Unknown"}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Date:{" "}
                {new Date(
                  appointment.appointmentDate
                ).toLocaleString()}
              </p>

              <p className="mt-2 text-sm dark:text-white">
                Status: {appointment.status}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
