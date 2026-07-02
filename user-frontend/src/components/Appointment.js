import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";
import { apiRequest } from "../utils/apiClient";

export default function Appointment() {
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    dob: "",
    age: "",
    address: "",
    consultationType: "offline",
    appointmentDate: "",
    timeSlot: "",
  });

  // ✅ Auto fill user data
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name,
        email: user.email,
      }));
    }
  }, [user]);

  // ❗ If not logged in
  if (!user) {
    return (
      <div className="text-center mt-20 text-red-500">
        Please login to book an appointment
      </div>
    );
  }

  // Calculate age
  const handleDobChange = (e) => {
    const dob = e.target.value;
    let age = "";

    if (dob) {
      const birthDate = new Date(dob);
      const today = new Date();
      age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();

      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
    }

    setFormData({ ...formData, dob, age });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const timeSlots = [
    "09:00-09:30",
    "09:30-10:00",
    "10:00-10:30",
    "10:30-11:00",
    "11:00-11:30",
    "11:30-12:00",
    "16:00-16:30",
    "16:30-17:00",
    "17:30-18:00",
    "20:10-20:30",
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();

    const submitData = { ...formData };

    if (formData.consultationType === "offline") {
     submitData.timeSlot = null;
    }

    const data = await apiRequest("/appointments/book", {
      method: "POST",
      body: JSON.stringify(submitData),
    });

    if (data?.success) {
      toast.success("Appointment booked successfully!");

      // ✅ Reset but keep user info
      setFormData((prev) => ({
        ...prev,
        phone: "",
        dob: "",
        age: "",
        address: "",
        appointmentDate: "",
        timeSlot: "",
      }));
    } else {
      toast.error(data?.message || "Booking failed");
    }
  };

  const inputClass =
    "w-full p-3 border rounded-md outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500";

  return (
    <section className="pt-28 pb-16 bg-green-50 px-6">
      <div className="max-w-4xl mx-auto">
        <h3 className="text-3xl font-bold text-green-700 text-center mb-10">
          Book an Appointment
        </h3>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white shadow-lg rounded-xl p-8"
        >
          {/* Name */}
          <div>
            <label>Full Name</label>
            <input name="name" required value={formData.name} onChange={handleChange} className={inputClass} />
          </div>

          {/* Email */}
          <div>
            <label>Email</label>
            <input type="email" name="email" required value={formData.email} onChange={handleChange} className={inputClass} />
          </div>

          {/* DOB */}
          <div>
            <label>Date of Birth</label>
            <input type="date" name="dob" required value={formData.dob} onChange={handleDobChange} className={inputClass} />
          </div>

          {/* Age */}
          <div>
            <label>Age</label>
            <input value={formData.age ? `${formData.age} years` : ""} readOnly className={inputClass} />
          </div>

          {/* Phone */}
          <div>
            <label>Phone</label>
            <input type="tel" name="phone" required value={formData.phone} onChange={handleChange} className={inputClass} />
          </div>

          {/* Consultation Type */}
          <div>
            <label>Consultation Type</label>
            <select name="consultationType" value={formData.consultationType} onChange={handleChange} className={inputClass}>
              <option value="offline">Offline</option>
              <option value="online">Online</option>
            </select>
          </div>

          {/* Date */}
          <div>
            <label>Appointment Date</label>
            <input type="date" name="appointmentDate" required value={formData.appointmentDate} onChange={handleChange} className={inputClass} />
          </div>

          {/* Slot */}
          {formData.consultationType === "offline" && (
            <p className="text-sm text-gray-500">
              Visit clinic between 9 AM - 12 PM or 4 PM - 6 PM
            </p>
          )}

          {formData.consultationType === "online" && (
            <div>
              <label>Time Slot</label>
              <select name="timeSlot" required value={formData.timeSlot} onChange={handleChange} className={inputClass}>
                <option value="">Select Time Slot</option>
                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>
          )}

          {/* Address */}
          <div className="md:col-span-2">
            <label>Address</label>
            <textarea name="address" required rows="3" value={formData.address} onChange={handleChange} className={inputClass} />
          </div>

          {/* Submit */}
          <div className="md:col-span-2 text-center">
            <button type="submit" className="bg-green-600 text-white px-10 py-3 rounded-lg hover:bg-green-700">
              Book Appointment
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}