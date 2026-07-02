module.exports = (name, amount, meetingLink) => `
  <h2>Payment Successful</h2>
  <p>Hi ${name},</p>
  <p>Your payment of <b>Rs. ${amount}</b> has been received.</p>
  ${
    meetingLink
      ? `<p>Your video consultation link is ready:</p><p><a href="${meetingLink}">${meetingLink}</a></p><p>This link is valid only for your scheduled appointment window.</p>`
      : ""
  }
  <p>Thank you for choosing HealthyBridge.</p>
`;
