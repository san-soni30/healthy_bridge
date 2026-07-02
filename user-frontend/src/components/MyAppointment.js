import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { apiRequest } from "../utils/apiClient";

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);

  const fetchAppointments = async () => {
    try {
      const data = await apiRequest("/appointments/my");
      setAppointments(data.appointments || []);
    } catch (err) {
      toast.error("Failed to load appointments");
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const makePayment = async (appointmentId) => {
    try {
      if (!window.Razorpay) {
        return toast.error("Payment gateway is still loading. Please try again.");
      }

      const data = await apiRequest("/appointments/create-order", {
        method: "POST",
        body: JSON.stringify({ appointmentId }),
      });

      if (!data?.order) {
        return toast.error(data?.message || "Unable to start payment");
      }

      const options = {
        key: data.key,
        amount: data.order.amount,
        currency: "INR",
        name: "HealthyBridge",
        description: "Online Consultation Payment",
        order_id: data.order.id,
        handler: async function (response) {
          const verifyData = await apiRequest("/appointments/verify-payment", {
            method: "POST",
            body: JSON.stringify({
              ...response,
              appointmentId,
            }),
          });

          if (verifyData?.success) {
            toast.success("Payment successful");
            setAppointments((prev) =>
              prev.map((a) =>
                a._id === appointmentId ? verifyData.appointment : a
              )
            );
          } else {
            toast.error(verifyData?.message || "Payment verification failed");
          }
        },
      };

      new window.Razorpay(options).open();
    } catch (err) {
      toast.error("Payment failed");
    }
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

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">My Appointments</h2>

      <div className="space-y-4">
        {appointments.map((appt) => (
          <div
            key={appt._id}
            className="p-4 bg-white shadow rounded-lg"
          >
            <p><b>Date:</b> {new Date(appt.appointmentDate).toLocaleDateString()}</p>
            <p><b>Type:</b> {appt.consultationType}</p>
            <p><b>Status:</b> {appt.status}</p>

            {/* 💰 SHOW PAYMENT BUTTON */}
            {appt.status === "approved" && appt.consultationType === "online" && (
              <button
                onClick={() => makePayment(appt._id)}
                className="mt-2 bg-green-600 text-white px-3 py-1 rounded"
              >
                Make Payment
              </button>
            )}

            {/* 🎥 SHOW MEETING LINK (ONLY ONLINE) */}
            {canJoinMeeting(appt) && (
                <a
                  href={appt.meetingLink}
                  target="_blank"
                  rel="noreferrer"
                  className="block mt-2 text-blue-600 underline"
                >
                  Join Meeting
                </a>
              )}

            {/* 🏥 OFFLINE MESSAGE */}
            {appt.consultationType === "offline" &&
              appt.status === "approved" && (
                <p className="mt-2 text-gray-600">
                  Visit clinic on selected date
                </p>
              )}

            {appt.status === "completed" && (
              <p className="mt-2 text-gray-600">
                Appointment completed.
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

