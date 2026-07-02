import React, { useState } from "react";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Login({ isOpen, onClose, onSignup }) {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showWelcome, setShowWelcome] = useState(false);
  const [username, setUsername] = useState("");

  const navigate = useNavigate();
  const { login } = useAuth();

  if (!isOpen && !showWelcome) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        login(data.user, data.token);

        setUsername(data.user.name);
        setShowWelcome(true); 
        onClose();

        setTimeout(() => {
          setShowWelcome(false);
          navigate("/dashboard");
        }, 2000);
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      {/* Login Modal */}
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white rounded-2xl shadow-lg w-96 p-6 relative">

            <button onClick={onClose} className="absolute top-3 right-3">
              <X />
            </button>

            <h2 className="text-2xl font-bold text-center text-green-600 mb-6">
              Login
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input name="email" placeholder="Email" onChange={handleChange} className="w-full p-2 border rounded" />
              <input name="password" type="password" placeholder="Password" onChange={handleChange} className="w-full p-2 border rounded" />
              <button className="w-full bg-green-600 text-white py-2 rounded">Login</button>
            </form>

            <p className="text-center mt-4">
              Don’t have an account?{" "}
              <span onClick={onSignup} className="text-green-600 cursor-pointer">Sign Up</span>
            </p>
          </div>
        </div>
      )}

      {/*  Welcome Modal */}
      {showWelcome && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white p-8 rounded-2xl shadow-xl text-center animate-scaleIn">
            <h2 className="text-2xl font-bold text-green-600">
              Welcome, {username}! 🎉
            </h2>
            <p className="text-gray-600 mt-2">Login Successful</p>
          </div>
        </div>
      )}
    </>
  );
}