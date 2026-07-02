import React, { useEffect, useState } from "react";
import API from "../api/api";
import { toast } from "react-toastify";

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [filter, setFilter] = useState("all");
const [typeFilter, setTypeFilter] = useState("all");
const [dateFilter, setDateFilter] = useState("");
const [timeFilter, setTimeFilter] = useState("");
const [selectedStatuses, setSelectedStatuses] = useState({});

  // 🔥 Fetch appointments
  const fetchAppointments = async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const res = await API.get("/api/appointments/all");
      setAppointments(Array.isArray(res.data.appointments) ? res.data.appointments : []);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Failed to fetch appointments. Please check that the backend is running and your admin session is valid.";
      setErrorMessage(message);
      setAppointments([]);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const resetFilters = () => {
    setFilter("all");
    setTypeFilter("all");
    setDateFilter("");
    setTimeFilter("");
  };

  // 🎨 Status colors
  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
        return "bg-blue-100 text-blue-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "rejected":
        return "bg-red-100 text-red-600";
      case "paid":
        return "bg-green-100 text-green-700";
      case "ongoing":
        return "bg-indigo-100 text-indigo-700";
      case "completed":
        return "bg-purple-100 text-purple-700";
      case "cancelled":
        return "bg-orange-100 text-orange-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  // 🔥 Update Status
  const updateStatus = async (id, status) => {
    if (!status) {
      toast.error("Please choose a status first");
      return;
    }

    try {
      await API.patch(`/api/appointments/status/${id}`, { status });
      toast.success("Status updated");
      setSelectedStatuses((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  const getNextStatuses = (appt) => {
    if (appt.status === "pending") {
      return ["approved", "rejected", "cancelled"];
    }

    if (appt.consultationType === "offline" && appt.status === "approved") {
      return ["completed", "cancelled"];
    }

    if (appt.consultationType === "online" && appt.status === "approved") {
      return ["cancelled"];
    }

    if (appt.consultationType === "online" && appt.status === "paid") {
      return ["ongoing", "completed", "cancelled"];
    }

    if (appt.consultationType === "online" && appt.status === "ongoing") {
      return ["completed", "cancelled"];
    }

    return [];
  };

  const getMeetingEndAt = (appt) => {
    if (appt.meetingExpiresAt) {
      return new Date(appt.meetingExpiresAt);
    }

    if (!appt.appointmentDate || !appt.timeSlot) {
      return null;
    }

    const [, end] = appt.timeSlot.split("-");
    const [hours, minutes] = end.split(":").map(Number);
    const endAt = new Date(appt.appointmentDate);
    endAt.setHours(hours, minutes, 0, 0);

    return endAt;
  };

  const canJoinMeeting = (appt) => {
    if (
      appt.consultationType !== "online" ||
      !["paid", "ongoing"].includes(appt.status) ||
      !appt.meetingLink
    ) {
      return false;
    }

    const meetingEndAt = getMeetingEndAt(appt);
    return !meetingEndAt || meetingEndAt >= new Date();
  };

  // 🎯 Filtered data
  const filteredAppointments = appointments.filter((appt) => {
  const matchStatus =
    filter === "all" || appt.status === filter;

  const matchType =
    typeFilter === "all" || appt.consultationType === typeFilter;

  const matchDate =
    !dateFilter ||
    new Date(appt.appointmentDate).toISOString().split("T")[0] === dateFilter;

  const matchTime =
    !timeFilter || appt.timeSlot === timeFilter;

  return matchStatus && matchType && matchDate && matchTime;
});

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6 text-green-700">
        Appointment Management
      </h2>

      {/* 🔍 FILTER */}
      <div className="flex gap-3 mb-6 flex-wrap">
        {["all", "pending", "approved", "paid", "ongoing", "completed", "rejected", "cancelled"].map(
          (f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg capitalize ${
                filter === f
                  ? "bg-green-600 text-white"
                  : "bg-gray-200 hover:bg-gray-300"
              }`}
            >
              {f}
            </button>
          )
        )}
      </div>
<div className="flex gap-3 mb-4 flex-wrap">

  {/* Consultation Type */}
  <select
    value={typeFilter}
    onChange={(e) => setTypeFilter(e.target.value)}
    className="border p-2 rounded"
  >
    <option value="all">All Types</option>
    <option value="online">Online</option>
    <option value="offline">Offline</option>
  </select>

  {/* Date */}
  <input
    type="date"
    value={dateFilter}
    onChange={(e) => setDateFilter(e.target.value)}
    className="border p-2 rounded"
  />

  {/* Time Slot */}
  <select
    value={timeFilter}
    onChange={(e) => setTimeFilter(e.target.value)}
    className="border p-2 rounded"
  >
    <option value="">All Time Slots</option>
    {[
      "09:00-09:30",
      "09:30-10:00",
      "10:00-10:30",
      "10:30-11:00",
    ].map((slot) => (
      <option key={slot}>{slot}</option>
    ))}
  </select>

  <button
    type="button"
    onClick={resetFilters}
    className="border px-4 py-2 rounded hover:bg-gray-100"
  >
    Clear Filters
  </button>

</div>
      <p className="text-sm text-gray-500 mb-3">
        Showing {filteredAppointments.length} of {appointments.length} appointments
      </p>
      {/* TABLE */}
      {loading ? (
        <p>Loading...</p>
      ) : errorMessage ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
          <p className="font-semibold">Unable to load appointments</p>
          <p className="text-sm mt-1">{errorMessage}</p>
          <button
            type="button"
            onClick={fetchAppointments}
            className="mt-3 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="bg-white shadow-xl rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-green-600 text-white">
              <tr>
                <th className="p-3">#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Date</th>
                <th>Time</th>
                <th>Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-6">
                    {appointments.length > 0
                      ? "No appointments match the current filters"
                      : "No appointments found"}
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((appt, index) => (
                  <tr
                    key={appt._id}
                    className="border-b hover:bg-gray-50 transition"
                  >
                    <td className="p-3">{index + 1}</td>
                    <td>{appt.name}</td>
                    <td>{appt.email}</td>
                    <td>
                      {new Date(
                        appt.appointmentDate
                      ).toLocaleDateString()}
                    </td>
                    <td>{appt.timeSlot || "—"}</td>
                    <td className="capitalize">
                      {appt.consultationType}
                    </td>

                    {/* STATUS BADGE */}
                    <td>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                          appt.status
                        )}`}
                      >
                        {appt.status}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="flex flex-col gap-2 py-2">

                      {/* 🔽 STATUS CHANGE */}
                      {getNextStatuses(appt).length > 0 && (
                        <div className="flex gap-2">
                        <select
                          onChange={(e) =>
                            setSelectedStatuses((prev) => ({
                              ...prev,
                              [appt._id]: e.target.value,
                            }))
                          }
                          className="border p-1 rounded min-w-36"
                          value={selectedStatuses[appt._id] || ""}
                        >
                          <option value="" disabled>
                            Change Status
                          </option>
                          {getNextStatuses(appt).map((nextStatus) => (
                            <option key={nextStatus} value={nextStatus}>
                              {nextStatus === "approved"
                                ? "Approve"
                                : nextStatus === "rejected"
                                ? "Reject"
                                : nextStatus === "cancelled"
                                ? "Cancel"
                                : nextStatus === "completed"
                                ? "Mark Completed"
                                : nextStatus === "ongoing"
                                ? "Mark Ongoing"
                                : nextStatus}
                            </option>
                          ))}
                        </select>
                          <button
                            type="button"
                            onClick={() =>
                              updateStatus(appt._id, selectedStatuses[appt._id])
                            }
                            className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 disabled:bg-gray-300"
                            disabled={!selectedStatuses[appt._id]}
                          >
                            Done
                          </button>
                        </div>
                      )}

                      {/* 🎥 MEETING */}
                     {canJoinMeeting(appt) && (
  <a
    href={appt.meetingLink}
    target="_blank"
    rel="noreferrer"
    className="bg-purple-500 text-white px-2 py-1 rounded text-center hover:bg-purple-600"
  >
    Join Meeting
  </a>
)}

                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
