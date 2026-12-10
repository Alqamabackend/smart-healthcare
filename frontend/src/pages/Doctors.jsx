
import { useEffect, useState } from "react";
import api from "../services/api";
import { Search, Stethoscope, Mail, CalendarDays } from "lucide-react";

const Doctors = ({ onBack }) => {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [appointmentDate, setAppointmentDate] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await api.get("/doctors/");
        setDoctors(res.data.doctors || []);
      } catch (error) {
        console.error("Doctors fetch failed:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  const filteredDoctors = doctors.filter((doctor) =>
    doctor.specialization?.toLowerCase().includes(search.toLowerCase())
  );

  const handleBooking = async (e) => {
    e.preventDefault();
    setBookingMessage("");
    setBookingLoading(true);

    try {
      const res = await api.post("/appointments/book", {
        doctorId: selectedDoctor.id,
        appointmentDate: new Date(appointmentDate).toISOString(),
        symptoms,
      });

      setBookingMessage(
        res.data.message || "Appointment booked successfully!"
      );

      setSelectedDoctor(null);
      setAppointmentDate("");
      setSymptoms("");
    } catch (error) {
      setBookingMessage(
        error.response?.data?.message || "Booking failed"
      );
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f9fc] p-6 dark:bg-gray-950">

      <button
        onClick={onBack}
        className="mb-5 rounded-xl bg-slate-200 px-4 py-2 dark:bg-gray-800 dark:text-white"
      >
        ← Back to Dashboard
      </button>

      <h1 className="text-3xl font-bold dark:text-white">
        Find Doctors
      </h1>

      <p className="mt-2 text-slate-500">
        Find the right specialist for your healthcare needs.
      </p>

      <div className="mt-6 flex items-center gap-3 rounded-xl border bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
        <Search className="text-slate-400" />

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by specialization..."
          className="w-full bg-transparent outline-none dark:text-white"
        />
      </div>

      {bookingMessage && (
        <p className="mt-4 rounded-xl bg-teal-50 p-4 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300">
          {bookingMessage}
        </p>
      )}

      {selectedDoctor && (
        <form
          onSubmit={handleBooking}
          className="mt-6 rounded-2xl border bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 className="mb-5 text-xl font-bold dark:text-white">
            Book Appointment with Dr. {selectedDoctor.user.name}
          </h2>

          <label className="mb-2 block font-medium dark:text-white">
            Appointment Date & Time
          </label>

          <input
            type="datetime-local"
            value={appointmentDate}
            onChange={(e) => setAppointmentDate(e.target.value)}
            min={new Date().toISOString().slice(0, 16)}
            required
            className="mb-4 w-full rounded-xl border p-3 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          />

          <label className="mb-2 block font-medium dark:text-white">
            Describe Your Symptoms
          </label>

          <textarea
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="Tell us how you are feeling..."
            required
            rows={4}
            className="mb-4 w-full rounded-xl border p-3 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          />

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={bookingLoading}
              className="flex-1 rounded-xl bg-teal-600 py-3 font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
            >
              {bookingLoading ? "Booking..." : "Confirm Appointment"}
            </button>

            <button
              type="button"
              onClick={() => setSelectedDoctor(null)}
              className="rounded-xl bg-slate-200 px-5 dark:bg-gray-700 dark:text-white"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="mt-8 text-slate-500">Loading doctors...</p>
      ) : filteredDoctors.length === 0 ? (
        <p className="mt-8 text-slate-500">No doctors found.</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filteredDoctors.map((doctor) => (
            <div
              key={doctor.id}
              className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-900/40">
                <Stethoscope size={26} />
              </div>

              <h2 className="mt-5 text-xl font-bold dark:text-white">
                Dr. {doctor.user.name}
              </h2>

              <p className="mt-1 font-medium text-teal-600">
                {doctor.specialization}
              </p>

              <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                <Mail size={16} />
                {doctor.user.email}
              </p>

              <button
                onClick={() => {
                  setSelectedDoctor(doctor);
                  setBookingMessage("");
                }}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 py-3 font-semibold text-white hover:bg-teal-700"
              >
                <CalendarDays size={18} />
                Book Appointment
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Doctors;
