import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaEnvelope, FaShieldAlt } from "react-icons/fa";
import api from "../utils/axios";

const VerifyOTP = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || "";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [timer, setTimer] = useState(60);

  useEffect(() => {
    if (!email) {
      navigate("/register");
    }
  }, [email, navigate]);

  useEffect(() => {
    if (timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const handleVerify = async (e) => {
    e.preventDefault();

    if (otp.length !== 6) {
      return alert("Please enter a valid 6-digit OTP.");
    }

    try {
      setLoading(true);

      const res = await api.post("/auth/verify-otp", {
        email,
        otp,
      });

      alert(res.data.message);

      navigate("/login");
    } catch (err) {
      alert(err.response?.data?.message || "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      setResending(true);

      const res = await api.post("/auth/resend-otp", {
        email,
      });

      alert(res.data.message);

      setTimer(60);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to resend OTP.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br flex items-center justify-center p-6">

      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">

        <div className="text-center">

          <div className="w-20 h-20 bg-indigo-100 rounded-full mx-auto flex items-center justify-center text-indigo-600 text-3xl">
            <FaShieldAlt />
          </div>

          <h1 className="text-3xl font-bold mt-5">
            Verify Email
          </h1>

          <p className="text-gray-500 mt-2">
            Enter the OTP sent to
          </p>

          <div className="flex items-center justify-center gap-2 mt-2 text-indigo-600 font-semibold">
            <FaEnvelope />
            <span>{email}</span>
          </div>

        </div>

        <form onSubmit={handleVerify} className="mt-8">

          <input
            type="text"
            maxLength={6}
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, ""))
            }
            placeholder="Enter 6-digit OTP"
            className="w-full border rounded-xl p-4 text-center text-2xl tracking-[10px] outline-none focus:border-indigo-600"
          />

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold transition"
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>

        </form>

        <div className="text-center mt-6">

          {timer > 0 ? (
            <p className="text-gray-500">
              Resend OTP in <span className="font-bold">{timer}s</span>
            </p>
          ) : (
            <button
              onClick={handleResend}
              disabled={resending}
              className="text-indigo-600 hover:underline font-semibold"
            >
              {resending ? "Sending..." : "Resend OTP"}
            </button>
          )}

        </div>

      </div>

    </div>
  );
};

export default VerifyOTP;
