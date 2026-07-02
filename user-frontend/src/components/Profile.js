import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";
import { getAvatarColor } from "../utils/avatar";

export default function Profile() {
  const { user, setUser } = useAuth();
const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState("edit");
  const [editMode, setEditMode] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  // ✅ ALWAYS declare hooks at top
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        password: "",
      });
    }
    
  }, [user]);

  useEffect(() => {
  const fetchAppointments = async () => {
    try {
       const token = sessionStorage.getItem("token");

      const res = await fetch("http://localhost:5000/api/appointments/my", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (res.ok) {
        setAppointments(data.appointments);
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Failed to load appointments");
    }
  };

  if (user) fetchAppointments();
}, [user]);

  // ✅ AFTER hooks → conditional render allowed
  if (!user) {
    return <div className="p-6 mt-24">Loading...</div>;
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    try {
       const token = sessionStorage.getItem("token");

      const res = await fetch("http://localhost:5000/api/user/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Profile updated!");

        const updatedUser = {
          ...user,
          name: formData.name,
          email: formData.email,
        };

        sessionStorage.setItem("user", JSON.stringify(updatedUser));
        setUser(updatedUser);
        setEditMode(false);
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error("Update failed");
    }
  };

const handlePayment = async (appointmentId) => {
  try {
    if (!window.Razorpay) {
      return toast.error("Payment gateway is still loading. Please try again.");
    }

    const token = sessionStorage.getItem("token");

    // 1️⃣ Create Razorpay order
    const res = await fetch(
      "http://localhost:5000/api/appointments/create-order",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ appointmentId }),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      return toast.error(data.message);
    }

    const options = {
      key: data.key,
      amount: data.order.amount,
      currency: "INR",
      name: "NutriFit",
      description: "Appointment Payment",
      order_id: data.order.id,

      // ✅ THIS IS WHERE YOUR HANDLER GOES
      handler: async function (response) {
        const verifyRes = await fetch(
          "http://localhost:5000/api/appointments/verify-payment",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              ...response,
              appointmentId,
            }),
          }
        );

        const verifyData = await verifyRes.json();

        if (verifyRes.ok) {
          toast.success("Payment successful");

          // ✅ update full appointment (meeting link included)
          setAppointments((prev) =>
            prev.map((a) =>
              a._id === appointmentId ? verifyData.appointment : a
            )
          );
        } else {
          toast.error(verifyData.message);
        }
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();

  } catch (err) {
    console.error(err);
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
    <div className="min-h-screen bg-gray-100 pt-28 p-8 flex justify-center">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl flex">

        {/* Sidebar */}
        <div className="w-1/3 border-r p-6">
          <div className="flex flex-col items-center">
            <div
              className={`w-24 h-24 flex items-center justify-center text-white text-6xl  rounded-full ${getAvatarColor(user.name)}`}
            >
              {user.name.charAt(0).toUpperCase()}
            </div>

            <h2 className="mt-3 font-semibold">{user.name}</h2>
            <p className="text-gray-500 text-sm">{user.email}</p>
          </div>

          <div className="mt-6 space-y-2">
            <button
              onClick={() => setActiveTab("edit")}
              className={`w-full text-left px-3 py-2 rounded ${
                activeTab === "edit" ? "bg-green-100" : "hover:bg-gray-100"
              }`}
            >
              Edit Profile
            </button>

            <button
              onClick={() => setActiveTab("appointments")}
              className={`w-full text-left px-3 py-2 rounded ${
                activeTab === "appointments"
                  ? "bg-green-100"
                  : "hover:bg-gray-100"
              }`}
            >
              Appointment History
            </button>

            <button
              onClick={() => setActiveTab("details")}
              className={`w-full text-left px-3 py-2 rounded ${
                activeTab === "details"
                  ? "bg-green-100"
                  : "hover:bg-gray-100"
              }`}
            >
              Your Details
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="w-2/3 p-6">

          {/* EDIT PROFILE */}
          {activeTab === "edit" && (
            <>
              <h2 className="text-xl font-semibold mb-4">Edit Profile</h2>

              <div className="space-y-3">
                <input
                  name="name"
                  disabled={!editMode}
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                />

                <input
                  name="email"
                  disabled={!editMode}
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full border p-2 rounded"
                />

                {editMode && (
                  <input
                    name="password"
                    type="password"
                    placeholder="New Password"
                    onChange={handleChange}
                    className="w-full border p-2 rounded"
                  />
                )}
              </div>

              <div className="mt-5 flex gap-3">
                {!editMode ? (
                  <button
                    onClick={() => setEditMode(true)}
                    className="bg-green-600 text-white px-4 py-2 rounded"
                  >
                    Edit
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleUpdate}
                      className="bg-blue-600 text-white px-4 py-2 rounded"
                    >
                      Save
                    </button>

                    <button
                      onClick={() => {
                        setEditMode(false);
                        setFormData({
                          name: user.name,
                          email: user.email,
                          password: "",
                        });
                      }}
                      className="bg-gray-400 text-white px-4 py-2 rounded"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </>
          )}

{activeTab === "appointments" && (
  <div>
    <h2 className="text-xl font-semibold mb-4">
      Appointment History
    </h2>

    {appointments.length === 0 ? (
      <p className="text-gray-500">No appointments yet.</p>
    ) : (
      <div className="space-y-4">
        {appointments.map((appt) => (
          <div
            key={appt._id}
            className="border rounded-xl p-4 shadow-sm hover:shadow-md transition"
          >
            <div className="flex justify-between items-center">
              <p className="font-semibold">
                {new Date(appt.appointmentDate).toLocaleDateString()}
              </p>

              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  appt.status === "pending"
                    ? "bg-yellow-100 text-yellow-700"
                    : appt.status === "approved"
                    ? "bg-blue-100 text-blue-700"
                    : appt.status === "paid"
                    ? "bg-green-100 text-green-700"
                    : appt.status === "ongoing"
                    ? "bg-indigo-100 text-indigo-700"
                    : appt.status === "completed"
                    ? "bg-gray-200 text-gray-700"
                    : appt.status === "cancelled"
                    ? "bg-orange-100 text-orange-600"
                    : "bg-red-100 text-red-600"
                }`}
              >
                {appt.status}
              </span>
            </div>

            <p className="text-sm mt-2">
              <strong>Type:</strong> {appt.consultationType}
            </p>

            <p className="text-sm">
              <strong>Time:</strong> {appt.timeSlot || "—"}
            </p>

            {appt.adminNote && (
              <p className="text-xs text-gray-500 mt-1">
                Note: {appt.adminNote}
              </p>
            )}

            {/* 🔥 PAYMENT BUTTON */}
            {/* {appt.status === "approved" && (
              <button
                onClick={async () => {
                  try {
                    const token = localStorage.getItem("token");

                    const res = await fetch(
                      `http://localhost:5000/api/appointments/confirm-payment/${appt._id}`,
                      {
                        method: "PATCH",
                        headers: {
                          "Content-Type": "application/json",
                          Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({
                          paymentId: "USER_PAYMENT",
                          method: "razorpay",
                          amount: 500,
                        }),
                      }
                    );

                    const data = await res.json();

                    if (res.ok) {
                      toast.success("Payment successful");

                      // 🔄 refresh appointments
                      setAppointments((prev) =>
                        prev.map((a) =>
                          a._id === appt._id ? data.appointment : a
                        )
                      );
                    } else {
                      toast.error(data.message);
                    }
                  } catch {
                    toast.error("Payment failed");
                  }
                }}
                className="mt-3 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                Make Payment
              </button>
            )} */}

{appt.status === "approved" && appt.consultationType === "online" && (
  <button
    onClick={() => handlePayment(appt._id)}
    className="bg-green-600 text-white px-3 py-1 rounded mt-2"
  >
    Pay Now
  </button>
)}
            {/* 🎥 MEETING LINK (ONLY ONLINE) */}
{canJoinMeeting(appt) && (
  <div className="mt-3 p-3 bg-purple-50 rounded">
    <p className="text-sm">📅 {new Date(appt.appointmentDate).toDateString()}</p>
    <p className="text-sm">⏰ {appt.timeSlot}</p>

    <a
      href={appt.meetingLink}
      target="_blank"
      rel="noreferrer"
      className="inline-block mt-2 bg-purple-600 text-white px-3 py-1 rounded"
    >
      Join Meeting
    </a>
  </div>
)}

            {/* 🏥 OFFLINE INFO */}
            {appt.consultationType === "offline" &&
              appt.status === "approved" && (
                <p className="mt-2 text-gray-600 text-sm">
                  Visit clinic on selected date.
                </p>
              )}

            {appt.status === "completed" && (
              <p className="mt-2 text-gray-600 text-sm">
                Appointment completed.
              </p>
            )}
          </div>
        ))}
      </div>
    )}
  </div>
)}
          {/* DETAILS */}
          {activeTab === "details" && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Your Details</h2>
              <p><strong>Name:</strong> {user.name}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Role:</strong> {user.role}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}



