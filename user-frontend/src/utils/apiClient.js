const API_URL = "http://localhost:5000/api";

export const apiRequest = async (endpoint, options = {}) => {
  const token = sessionStorage.getItem("token");

  try {
    const res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    });

    // 🚨 Auto logout on 401
    if (res.status === 401) {
      sessionStorage.clear();

      // Redirect to login
      window.location.href = "/";
      return { success: false, message: "Session expired" };
    }

  if (!res.ok) {
  const errorData = await res.json();
  console.error("API ERROR:", errorData);
  return errorData;
}

    return await res.json();
  } catch (error) {
    console.error("API Error:", error);
    return { success: false, message: "Server error" };
  }
};