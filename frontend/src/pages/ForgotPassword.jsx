// src/pages/ForgotPassword.jsx
import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { toast } from "react-toastify";

/* ---------- Starfield helpers (stable, memoized) ---------- */
function generateStars(count) {
  return Array.from({ length: count }, (_, i) => {
    const size = Math.random() * 2 + 0.6;      // 0.6–2.6px
    const x = Math.random() * 100;             // %
    const y = Math.random() * 100;             // %
    const duration = Math.random() * 5 + 3;    // 3–8s
    const delay = -(Math.random() * duration); // negative = starts mid-cycle
    const hue = [210, 45, 0, 260][Math.floor(Math.random() * 4)];
    const opacity = Math.random() * 0.5 + 0.5; // 0.5–1
    return { id: i, size, x, y, duration, delay, hue, opacity };
  });
}
function generateShootingStars() {
  return [
    { left: "78%", top: "12%", delay: "-1s" },
    { left: "54%", top: "28%", delay: "-0.6s" },
    { left: "68%", top: "48%", delay: "-2.2s" },
  ];
}

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const stars = useMemo(() => generateStars(320), []);
  const shooting = useMemo(() => generateShootingStars(), []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return toast.error("Email is required");

    try {
      setSubmitting(true);
      const { data } = await api.post("/api/v1/user/forgot-password", { email: trimmed });
      if (data?.success) {
        toast.success(data?.message ?? "If that email exists, a reset link has been sent");
        setEmail("");
      } else {
        toast.error(data?.message ?? "Failed to send reset link");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Error sending reset link");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center h-screen overflow-hidden bg-[#090a0f]">
      {/* Starfield CSS */}
      <style>{`
        .star {
          position: absolute;
          border-radius: 50%;
          will-change: opacity, transform;
          animation-name: twinkle;
          animation-iteration-count: infinite;
          animation-direction: alternate;
          animation-timing-function: ease-in-out;
          filter: drop-shadow(0 0 2px rgba(255,255,255,0.25));
        }
        @keyframes twinkle {
          0%   { opacity: 0.35; transform: scale(0.8); }
          100% { opacity: 1;    transform: scale(1.2); }
        }
        .shooting-star {
          position: absolute;
          width: 2px;
          height: 110px;
          background: linear-gradient(white, transparent);
          opacity: 0.85;
          transform: rotate(45deg);
          filter: drop-shadow(0 0 6px rgba(255,255,255,0.9));
          animation: shoot 2.8s linear infinite;
          will-change: transform, opacity;
        }
        @keyframes shoot {
          0%   { transform: translate(0,0) rotate(45deg); opacity: 0; }
          8%   { opacity: 1; }
          100% { transform: translate(-1200px, 1200px) rotate(45deg); opacity: 0; }
        }
      `}</style>

      {/* Stars */}
      {stars.map((s) => (
        <div
          key={s.id}
          className="star pointer-events-none"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            backgroundColor: `hsla(${s.hue}, 90%, 85%, ${s.opacity})`,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}

      {/* Shooting stars */}
      {shooting.map((st, i) => (
        <div
          key={i}
          className="shooting-star"
          style={{ left: st.left, top: st.top, animationDelay: st.delay }}
        />
      ))}

      {/* Card */}
      <div className="relative z-10 w-full max-w-md p-6 shadow-2xl rounded-2xl bg-black/70 backdrop-blur-md border border-gray-700 mx-4">
        <div className="mb-6">
          <h1 className="text-center text-2xl font-bold text-white">Forgot Password</h1>
          <p className="mt-2 text-sm text-center text-gray-300">
            Enter your account email and we’ll send you a reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">
              <span className="label-text text-gray-300">Email</span>
            </label>
            <input
              type="email"
              className="input input-bordered w-full bg-gray-900/70 text-white border-gray-600"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <button
            type="submit"
            className="btn w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 border-0 text-white hover:scale-105 transition-transform disabled:opacity-60"
            disabled={submitting}
          >
            {submitting ? "Sending..." : "Send reset link"}
          </button>

          <p className="text-center text-gray-300 text-sm">
            Remembered it?{" "}
            <Link to="/login" className="underline text-indigo-400 hover:text-pink-400">
              Back to login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default ForgotPassword;
