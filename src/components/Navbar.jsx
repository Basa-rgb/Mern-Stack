import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaTicketAlt, FaBars, FaTimes } from "react-icons/fa";
import { AuthContext } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
    setMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-gray-900 shadow-lg">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 text-2xl font-bold text-white"
          >
            <FaTicketAlt className="text-blue-500" />
            <span>EventHub</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className="text-gray-300 hover:text-white transition"
            >
              Home
            </Link>

            <Link
              to="/events"
              className="text-gray-300 hover:text-white transition"
            >
              Events
            </Link>

            {user?.role === "admin" && (
              <Link
                to="/admin"
                className="text-gray-300 hover:text-white transition"
              >
                Admin
              </Link>
            )}

            {user && user.role !== "admin" && (
              <Link
                to="/dashboard"
                className="text-gray-300 hover:text-white transition"
              >
                My Bookings
              </Link>
            )}

            {user ? (
              <>
                <span className="text-white font-medium">
                  Hi, {user.name}
                </span>

                <button
                  onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-300 hover:text-white transition"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-white text-2xl"
          >
            {menuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden flex flex-col gap-4 py-4 border-t border-gray-700">
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="text-gray-300 hover:text-white"
            >
              Home
            </Link>

            <Link
              to="/events"
              onClick={() => setMenuOpen(false)}
              className="text-gray-300 hover:text-white"
            >
              Events
            </Link>

            {user?.role === "admin" && (
              <Link
                to="/admin"
                onClick={() => setMenuOpen(false)}
                className="text-gray-300 hover:text-white"
              >
                Admin
              </Link>
            )}

            {user && user.role !== "admin" && (
              <Link
                to="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="text-gray-300 hover:text-white"
              >
                My Bookings
              </Link>
            )}

            {user ? (
              <>
                <span className="text-white font-medium">
                  Hi, {user.name}
                </span>

                <button
                  onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="text-gray-300 hover:text-white"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-center"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;