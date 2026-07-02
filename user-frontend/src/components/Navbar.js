import React, { useState, useRef, useEffect } from "react";
import { User } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import Login from "./Login";
import Signup from "./Signup";
import { useAuth } from "../context/AuthContext";
import EditProfileModal from "./EditProfileModal";
import { getAvatarColor } from "../utils/avatar";
export default function Navbar() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isSignupOpen, setIsSignupOpen] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const menuRef = useRef(); // ✅ reference for outside click

  const openSignup = () => {
    setIsLoginOpen(false);
    setIsSignupOpen(true);
  };

  const openLogin = () => {
    setIsSignupOpen(false);
    setIsLoginOpen(true);
  };

  // ✅ Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);


  return (
    <nav className="fixed top-0 w-full bg-green-100 shadow-md z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

        {/* Logo */}
        <h1 className="text-3xl font-bold">
          <NavLink to="/" className="flex gap-1">
            <span className="text-green-600">Healthy</span>
            <span>Bridge</span>
          </NavLink>
        </h1>

        {/* Links */}
        <ul className="hidden md:flex space-x-6">
          <li><NavLink to="/about">About</NavLink></li>
          <li><NavLink to="/appointment">Appointment</NavLink></li>
          <li><NavLink to="/blog">Blog</NavLink></li>
          <li><NavLink to="/feedback">Feedback</NavLink></li>
          <li><NavLink to="/contact">Contact</NavLink></li>
        </ul>

        {/* Right Section */}
        <div className="relative" ref={menuRef}>
          {!user ? (
            <button
              onClick={() => setIsLoginOpen(true)}
              className="bg-green-600 p-2 rounded-full"
            >
              <User className="text-white" />
            </button>
          ) : (
            <>
              {/* Avatar Button */}
              <button
                onClick={() => setShowMenu(!showMenu)}
                className={`w-10 h-10 flex items-center justify-center text-white rounded-full ${getAvatarColor(user.name)}`}
              >
                {user.name.charAt(0).toUpperCase()}
              </button>

              {/* Dropdown */}
              {showMenu && (
                <div className="absolute right-0 mt-2 w-52 bg-white shadow-lg rounded-xl p-3 transition-all duration-200">
                  <p className="font-semibold mb-2">Hi, {user.name}</p>
                  <button
    onClick={() => {
      navigate("/profile");
      setShowMenu(false);
    }}
    className="w-full text-left px-3 py-2 hover:bg-green-100 rounded"
  >
    👤 Your Account
  </button>
                  <button
                    onClick={() => {
                      logout();
                      navigate("/");
                    }}
                    className="w-full text-left px-3 py-2 text-red-500 hover:bg-red-100 rounded"
                  >
                    Logout
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Modals */}
      <Login
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onSignup={openSignup}
      />
      <Signup
        isOpen={isSignupOpen}
        onClose={() => setIsSignupOpen(false)}
        onLogin={openLogin}
      />
      <EditProfileModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        user={user}
        onUpdate={(updatedUser) => {
          // update context
          window.location.reload(); // quick fix OR update context properly
        }}
      />
    </nav>
  );
}