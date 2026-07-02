const crypto = require("crypto");

const createFallbackMeeting = (payload) => {
  const meetingToken = crypto.randomBytes(24).toString("hex");
  const roomName = `healthybridge-${payload.appointmentId}-${meetingToken.slice(0, 10)}`;

  return {
    meetingToken,
    meetingLink: `https://meet.jit.si/${roomName}`,
  };
};

const callMeetingWorkflow = async (payload) => {
  if (!process.env.N8N_MEETING_WEBHOOK) {
    return createFallbackMeeting(payload);
  }

  let response;

  try {
    response = await fetch(process.env.N8N_MEETING_WEBHOOK, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-n8n-secret": process.env.N8N_SECRET,
      },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error("Meeting workflow failed, using fallback:", err.message);
    return createFallbackMeeting(payload);
  }

  if (!response.ok) {
    const text = await response.text();
    console.error("Meeting workflow failed, using fallback:", text);
    return createFallbackMeeting(payload);
  }

  const data = await response.json();

  if (!data.meetingLink || !data.meetingToken) {
    return createFallbackMeeting(payload);
  }

  return data;
};

module.exports = { callMeetingWorkflow };


