module.exports = (name, date, timeSlot, consultationType = "online") => `
  <h2>Appointment Approved</h2>
  <p>Hello ${name},</p>
  <p>Your ${consultationType} appointment has been approved.</p>
  <p><b>Date:</b> ${date}</p>
  <p><b>Time:</b> ${timeSlot}</p>
  ${
    consultationType === "online"
      ? "<p>Please proceed with payment from your account. Your video meeting link will be available after payment.</p>"
      : "<p>No online payment is required. Please visit the clinic at the scheduled time.</p>"
  }
`;
