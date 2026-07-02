const Appointment = require('../models/Appointment');
const { sendEmail } = require("../services/emailService");
const { callMeetingWorkflow } = require("../services/n8nService");
const appointmentBooked = require("../templates/appointmentBooked");
const appointmentApproved = require("../templates/appointmentApproved");
const paymentConfirmed = require("../templates/paymentConfirmed");
const meetingLinkTemplate = require("../templates/meetingLink");

const razorpay = require("../config/razorpay");
const crypto = require("crypto");

// Helper - Meeting token generation
// const generateMeetingToken = () => {
//   return crypto.randomBytes(32).toString("hex");
// }

// Helper - Passed time slot verification
const isPastTimeSlot = (appointmentDate, timeSlot) => {
  const [startTime] = timeSlot.split("-");
  const [hours, minutes] = startTime.split(":").map(Number);

  const slotDateTime = new Date(appointmentDate);
  slotDateTime.setHours(hours, minutes, 0, 0);

  return slotDateTime < new Date();
};

// Helper - Meeting Link expiration
const isMeetingExpired = (expiresAt) => {
  return expiresAt && expiresAt < new Date();
};

const formatDate = (date) => new Date(date).toDateString();

const getDisplayTime = (appointment) =>
  appointment.timeSlot || "Clinic hours: 9 AM - 12 PM or 4 PM - 6 PM";

const getMeetingEndAt = (appointment) => {
  if (appointment.meetingExpiresAt) {
    return appointment.meetingExpiresAt;
  }

  if (!appointment.appointmentDate || !appointment.timeSlot) {
    return null;
  }

  const [, end] = appointment.timeSlot.split("-");
  const [hours, minutes] = end.split(":").map(Number);
  const endAt = new Date(appointment.appointmentDate);
  endAt.setHours(hours, minutes, 0, 0);

  return endAt;
};

const clearMeetingDetails = (appointment) => {
  appointment.meetingLink = undefined;
  appointment.meetingToken = undefined;
  appointment.meetingExpiresAt = undefined;
};

const completeExpiredOnlineAppointments = async (filter = {}) => {
  const appointments = await Appointment.find({
    ...filter,
    consultationType: "online",
    status: { $in: ["paid", "ongoing"] },
  });

  const now = new Date();

  for (const appointment of appointments) {
    const meetingEndAt = getMeetingEndAt(appointment);

    if (meetingEndAt && meetingEndAt < now) {
      appointment.status = "completed";
      appointment.adminNote =
        appointment.adminNote || "Auto-completed after scheduled meeting time";
      clearMeetingDetails(appointment);
      await appointment.save({ validateBeforeSave: false });
    }
  }
};

const getAllowedTransitions = (appointment) => {
  if (appointment.consultationType === "online") {
    return {
      pending: ["approved", "rejected", "cancelled"],
      approved: ["cancelled"],
      paid: ["ongoing", "completed", "cancelled"],
      ongoing: ["completed", "cancelled"],
    };
  }

  return {
    pending: ["approved", "rejected", "cancelled"],
    approved: ["completed", "cancelled"],
  };
};

const sendStatusEmail = async (appointment) => {
  if (appointment.status === "approved") {
    await safeSendEmail({
      to: appointment.email,
      subject: "Appointment Approved",
      html: appointmentApproved(
        appointment.name,
        formatDate(appointment.appointmentDate),
        getDisplayTime(appointment),
        appointment.consultationType
      ),
    });
    return;
  }

  const statusText =
    appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1);

  await safeSendEmail({
    to: appointment.email,
    subject: `Appointment ${statusText}`,
    html: `
      <h2>Appointment ${statusText}</h2>
      <p>Hello ${appointment.name},</p>
      <p>Your ${appointment.consultationType} appointment status is now <b>${appointment.status}</b>.</p>
      <p><b>Date:</b> ${formatDate(appointment.appointmentDate)}</p>
      <p><b>Time:</b> ${getDisplayTime(appointment)}</p>
      ${appointment.adminNote ? `<p><b>Note:</b> ${appointment.adminNote}</p>` : ""}
    `,
  });
};

// Helper - Meeting link join request withing time slot
const isWithinAppointmentWindow = (appointmentDate, timeSlot) => {
  const [start, end] = timeSlot.split("-");

  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);

  const startTime = new Date(appointmentDate);
  startTime.setHours(sh, sm, 0, 0);

  const endTime = new Date(appointmentDate);
  endTime.setHours(eh, em, 0, 0);

  const now = new Date();

  return now >= startTime && now <= endTime;
};

// Helper - If sendEmail fails
const safeSendEmail = async (options) => {
  try {
    await sendEmail(options);
  } catch (err) {
    console.error("📧 Email failed:", err.message);
  }
};

// Helper - Appointment cancel if payement not done within duration
const autoCancelUnpaidAppointments = async () => {
  const expiryTime = new Date(Date.now() - 24 * 60 * 60 * 1000);

  await Appointment.updateMany(
    {
      status: "approved",
      consultationType: "online",
      updatedAt: { $lt: expiryTime },
    },
    {
      status: "cancelled",
      adminNote: "Auto-cancelled due to non-payment",
    }
  );
};

if (process.env.NODE_ENV !== "test") {
  setInterval(() => {
    completeExpiredOnlineAppointments().catch((err) =>
      console.error("Auto-complete appointments failed:", err.message)
    );
  }, 60 * 1000);
}


// Book Appointment (Client)
exports.bookAppointment = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      dob,
      appointmentDate,
      timeSlot,
      consultationType,
      address,
    } = req.body;

    const selectedDate = new Date(appointmentDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (Number.isNaN(selectedDate.getTime())) {
      return res.status(400).json({
        message: "Please select a valid appointment date",
      });
    }

    const selectedDay = new Date(selectedDate);
    selectedDay.setHours(0, 0, 0, 0);

    if (selectedDay < today) {
      return res.status(400).json({
        message: "Appointment date must be today or future",
      });
    }

    // ✅ Only check timeSlot for ONLINE
    if (consultationType === "online") {
      if (!timeSlot) {
        return res.status(400).json({
          message: "Time slot is required for online consultation",
        });
      }

      if (
        selectedDate.toDateString() === today.toDateString() &&
        isPastTimeSlot(selectedDate, timeSlot)
      ) {
        return res.status(400).json({
          message:
            "Selected time slot has already passed. Please choose another slot.",
        });
      }
    }

    const appointment = await Appointment.create({
      user: req.user.id,
      name,
      email,
      phone,
      dob,
      appointmentDate,
      ...(consultationType === "online" ? { timeSlot } : {}),
      consultationType,
      address,
    });

    await safeSendEmail({
      to: appointment.email,
      subject: "Appointment Request Received",
      html: appointmentBooked(
        appointment.name,
        formatDate(appointment.appointmentDate),
        getDisplayTime(appointment)
      ),
    });

    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      appointment,
    });

  } catch (error) {
    console.error("BOOK ERROR:", error); // ✅ ADD THIS

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Selected date and time slot is already booked",
      });
    }

    return res.status(500).json({ message: error.message });
  }
};

// View all appointments (Admin)
// exports.getAllAppointments = async (req, res) => {
//   try {
//     await autoCancelUnpaidAppointments();

//     const appointments = await Appointment.find().sort({ createdAt: -1 });

//     for (const appointment of appointments) {
//       if (isMeetingExpired(appointment.meetingExpiresAt)) {
//         appointment.meetingLink = null;
//         appointment.meetingExpiresAt = null;
//         await appointment.save();
//       }
//     }

//     return res.status(200).json({ appointments });

//   } catch (error) {
//     return res.status(500).json({ message: error.message });
//   }
// };

exports.getAllAppointments = async (req, res) => {
  try {
    await completeExpiredOnlineAppointments();

    const appointments = await Appointment.find()
      .sort({ createdAt: -1 });

    res.status(200).json({ appointments });

  } catch (error) {
    console.error("ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get logged-in user's appointments
exports.getMyAppointments = async (req, res) => {
  try {
    await completeExpiredOnlineAppointments({ user: req.user.id });

    const appointments = await Appointment.find({ user: req.user.id })
      .sort({ createdAt: -1 });

    res.status(200).json({ appointments });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update appointment status (Admin)
exports.updateAppointment = async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    const allowedTransitions = getAllowedTransitions(appointment);

    if (
      allowedTransitions[appointment.status] &&
      !allowedTransitions[appointment.status].includes(status)
    ) {
      return res.status(400).json({
        message: `Invalid status transition from ${appointment.status} to ${status}`,
      });
    }

    appointment.status = status;
    if (adminNote) appointment.adminNote = adminNote;

    if (status === "completed" || status === "cancelled" || status === "rejected") {
      clearMeetingDetails(appointment);
    }

    await appointment.save({ validateBeforeSave: false });

    await sendStatusEmail(appointment);

    return res.status(200).json({
      message: "Appointment status updated successfully",
      appointment,
    });

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Meeting Link handling 
exports.joinMeeting = async (req, res) => {
  try {
    const { token } = req.params;

    const appointment = await Appointment.findOne({
      meetingToken: token,
      status: { $in: ["paid", "ongoing"] },
    });

    if (!appointment) {
      return res.status(404).json({ message: "Invalid meeting link" });
    }

    const meetingEndAt = getMeetingEndAt(appointment);

    if (meetingEndAt && meetingEndAt < new Date()) {
      appointment.status = "completed";
      appointment.adminNote =
        appointment.adminNote || "Auto-completed after scheduled meeting time";
      clearMeetingDetails(appointment);
      await appointment.save({ validateBeforeSave: false });

      return res.status(403).json({ message: "Meeting link expired" });
    }

    if (!isWithinAppointmentWindow(
      appointment.appointmentDate,
      appointment.timeSlot
    )) {
      return res.status(403).json({
        message: "Meeting link is not active yet",
      });
    }

    if (appointment.status !== "ongoing") {
      appointment.status = "ongoing";
      await appointment.save({ validateBeforeSave: false });
    }

    return res.status(200).json({
      message: "Meeting access granted",
      appointmentId: appointment._id,
    });

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};


// Delete appointment (Admin)
exports.deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    await appointment.deleteOne();
    return res.status(200).json({ message: 'Appointment deleted successfully' });

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};



// Create payment order
exports.createOrder = async (req, res) => {
  try {
    const { appointmentId } = req.body;

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.user.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: "Access denied for this appointment" });
    }

    if (appointment.status !== "approved") {
      return res.status(400).json({
        message: "Only approved appointments can be paid",
      });
    }

    if (appointment.consultationType !== "online") {
      return res.status(400).json({
        message: "Online payment is available only for online consultations",
      });
    }

    if (!razorpay || !process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({
        message: "Razorpay is not configured on the server",
      });
    }

    const options = {
      amount: 1 * 100, // ₹500
      currency: "INR",
      receipt: appointment._id.toString(),
    };

    const order = await razorpay.orders.create(options);

    res.status(200).json({
      order,
      key: process.env.RAZORPAY_KEY_ID,
    });

  } catch (err) {
    console.error("RAZORPAY ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};


exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      appointmentId,
    } = req.body;

    if (!process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({
        message: "Razorpay is not configured on the server",
      });
    }

    const sign = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign)
      .digest("hex");

    if (razorpay_signature !== expectedSign) {
      return res.status(400).json({ message: "Payment verification failed" });
    }

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.user.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: "Access denied for this appointment" });
    }

    if (appointment.status !== "approved") {
      return res.status(400).json({
        message: "Payment allowed only after approval",
      });
    }

    if (appointment.consultationType !== "online") {
      return res.status(400).json({
        message: "Offline consultations do not require online payment",
      });
    }

    // ✅ Save payment
    appointment.payment = {
      paymentId: razorpay_payment_id,
      method: "razorpay",
      amount: 1,
      paidAt: new Date(),
    };

    appointment.status = "paid";

    // 🎥 Generate meeting ONLY for online
    if (appointment.consultationType === "online") {
      const data = await callMeetingWorkflow({
        appointmentId: appointment._id.toString(),
        name: appointment.name,
        email: appointment.email,
        appointmentDate: appointment.appointmentDate,
        timeSlot: appointment.timeSlot,
      });

      appointment.meetingLink = data.meetingLink;
      appointment.meetingToken = data.meetingToken;

      // expiry
      const [_, end] = appointment.timeSlot.split("-");
      const [eh, em] = end.split(":").map(Number);

      const expiresAt = new Date(appointment.appointmentDate);
      expiresAt.setHours(eh, em, 0, 0);

      appointment.meetingExpiresAt = expiresAt;
    }

    await appointment.save();

    await safeSendEmail({
      to: appointment.email,
      subject: "Payment Successful",
      html: paymentConfirmed(appointment.name, 1, appointment.meetingLink),
    });

    await safeSendEmail({
      to: appointment.email,
      subject: "Video Consultation Link",
      html: meetingLinkTemplate(appointment.name, appointment.meetingLink),
    });

    res.json({
      success: true,
      message: "Payment successful",
      appointment,
    });

  } catch (err) {
    console.error("VERIFY PAYMENT ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};
