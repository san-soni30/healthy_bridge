export const getProfile = async () => {
  const token = sessionStorage.getItem("token");

  const res = await fetch("http://localhost:5000/api/user/profile", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  // 🔥 Auto redirect on 401
  if (res.status === 401) {
    sessionStorage.clear();
    window.location.href = "/login"; 
    return;
  }

  return res.json();
};