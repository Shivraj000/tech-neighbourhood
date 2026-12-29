import React, { useMemo, useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { api } from "../lib/api";
import { toast } from "react-toastify";

/* ---------- Starfield helpers ---------- */
function generateStars(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    size: Math.random() * 2 + 0.6,
    x: Math.random() * 100,
    y: Math.random() * 100,
    duration: Math.random() * 5 + 3,
    delay: -(Math.random() * 5),
    hue: [210, 45, 0, 260][Math.floor(Math.random() * 4)],
    opacity: Math.random() * 0.5 + 0.5,
  }));
}

function generateShootingStars() {
  return [
    { left: "78%", top: "12%", delay: "-1s" },
    { left: "54%", top: "28%", delay: "-0.6s" },
    { left: "68%", top: "48%", delay: "-2.2s" },
  ];
}

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const stars = useMemo(() => generateStars(300), []);
  const shooting = useMemo(() => generateShootingStars(), []);

  // If token missing
  useEffect(() => {
    if (!token) {
      toast.error("Invalid reset link");
      navigate("/login");
    }
  }, [token, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (pw.length < 6) return toast.error("Password must be at least 6 characters");
    if (pw !== pw2) return toast.error("Passwords do not match");

    try {
      setSubmitting(true);

      const { data } = await api.post(`/api/v1/user/reset-password/${token}`, {
        password: pw,
      });

      if (data?.success) {
        toast.success(data.message || "Password reset successful");

        setPw("");
        setPw2("");

        setTimeout(() => navigate("/login"), 800);
      } else {
        toast.error(data?.message || "Failed to reset password");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Reset link expired or invalid");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex items-center justify-center h-screen overflow-hidden bg-[#090a0f]">
      <style>{`
        .star {
          position:absolute;
          border-radius:50%;
          animation:twinkle infinite alternate ease-in-out;
        }
        @keyframes twinkle {
          from {opacity:.4;transform:scale(.8)}
          to {opacity:1;transform:scale(1.2)}
        }
        .shooting-star {
          position:absolute;
          width:2px;
          height:110px;
          background:linear-gradient(white,transparent);
          transform:rotate(45deg);
          animation:shoot 3s linear infinite;
        }
        @keyframes shoot {
          from {transform:translate(0,0) rotate(45deg);opacity:0}
          10%{opacity:1}
          to {transform:translate(-1200px,1200px) rotate(45deg);opacity:0}
        }
      `}</style>

      {stars.map((s) => (
        <div
          key={s.id}
          className="star"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            background: `hsla(${s.hue},90%,85%,${s.opacity})`,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}

      {shooting.map((st, i) => (
        <div
          key={i}
          className="shooting-star"
          style={{ left: st.left, top: st.top, animationDelay: st.delay }}
        />
      ))}

      <div className="relative z-10 w-full max-w-md p-6 rounded-2xl bg-black/70 backdrop-blur border border-gray-700 shadow-2xl mx-4">
        <h1 className="text-center text-2xl font-bold text-white mb-2">
          Reset Password
        </h1>

        <p className="text-center text-gray-300 text-sm mb-6">
          Enter your new password below.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <label className="text-gray-300 text-sm">New Password</label>

            <input
              type={show ? "text" : "password"}
              className="input input-bordered w-full pr-10 bg-gray-900 text-white border-gray-600"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              required
            />

            <button
              type="button"
              className="absolute right-3 top-8 text-gray-400"
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <div>
            <label className="text-gray-300 text-sm">Confirm Password</label>
            <input
              type={show ? "text" : "password"}
              className="input input-bordered w-full bg-gray-900 text-white border-gray-600"
              value={pw2}
              onChange={(e) => setPw2(e.target.value)}
              required
            />
          </div>

          <button
            disabled={submitting}
            className="btn w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 border-0 text-white disabled:opacity-60"
          >
            {submitting ? "Resetting..." : "Reset Password"}
          </button>

          <p className="text-center text-sm text-gray-300">
            <Link to="/login" className="underline text-indigo-400">
              Back to login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default ResetPassword;
