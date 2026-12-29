
import React, { useMemo, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { setUser } from "../redux/authSlice";

function generateStars(count) {
  return Array.from({ length: count }, (_, i) => {
    const size = Math.random() * 2 + 0.6;
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const duration = Math.random() * 5 + 3;
    const delay = -(Math.random() * duration);
    const hue = [210, 45, 0, 260][Math.floor(Math.random() * 4)];
    const opacity = Math.random() * 0.5 + 0.5;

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

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);

  const [input, setInput] = useState({
    email: "",
    password: "",
  });

  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // Destination after successful login
  const redirectTo = location.state?.from || "/";

  // Message received from Get Started button
  const loginMessage = location.state?.message;

  // Wrong credentials popup
  const [errOpen, setErrOpen] = useState(false);
  const [errText, setErrText] = useState("Incorrect email or password");

  // Generate background stars only once
  const STAR_COUNT = 400;

  const stars = useMemo(
    () => generateStars(STAR_COUNT),
    []
  );

  const shootingStars = useMemo(
    () => generateShootingStars(),
    []
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setInput((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errOpen) {
      setErrOpen(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);

      const { data } = await axios.post(
        "http://localhost:8000/api/v1/user/login",
        input,
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      if (data?.success) {
        // Save logged-in user in Redux
        dispatch(setUser(data.user));

        // Save user in localStorage
        localStorage.setItem(
          "tb_user",
          JSON.stringify(data.user)
        );

        toast.success(
          data?.message ?? "Logged in successfully"
        );

        // Redirect to the requested page
        navigate(redirectTo, {
          replace: true,
        });

      } else {
        const msg = data?.message ?? "Login failed";

        toast.error(msg);

        const low = String(msg).toLowerCase();

        if (
          low.includes("invalid") ||
          low.includes("incorrect")
        ) {
          setErrText(msg || "Incorrect email or password");
          setErrOpen(true);
        }
      }

    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong";

      console.error(msg);

      toast.error(msg);

      const low = String(msg).toLowerCase();

      if (
        low.includes("invalid") ||
        low.includes("incorrect")
      ) {
        setErrText(
          error?.response?.data?.message ||
          "Incorrect email or password"
        );

        setErrOpen(true);
      }

    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center h-screen overflow-hidden bg-[#090a0f]">

      {/* Starfield styles */}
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
          0% {
            opacity: 0.35;
            transform: scale(0.8);
          }

          100% {
            opacity: 1;
            transform: scale(1.2);
          }
        }

        .shooting-star {
          position: absolute;
          width: 2px;
          height: 110px;
          background: linear-gradient(white, transparent);
          opacity: 0.8;
          transform: rotate(45deg);
          filter: drop-shadow(0 0 6px rgba(255,255,255,0.9));
          animation: shoot 2.8s linear infinite;
          will-change: transform, opacity;
        }

        @keyframes shoot {
          0% {
            transform: translate(0,0) rotate(45deg);
            opacity: 0;
          }

          8% {
            opacity: 1;
          }

          100% {
            transform: translate(-1200px, 1200px) rotate(45deg);
            opacity: 0;
          }
        }

        @keyframes pop-in {
          0% {
            transform: translateY(8px) scale(0.98);
            opacity: 0;
          }

          100% {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
        }
      `}</style>

      {/* Background Stars */}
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

      {/* Shooting Stars */}
      {shootingStars.map((st, i) => (
        <div
          key={i}
          className="shooting-star"
          style={{
            left: st.left,
            top: st.top,
            animationDelay: st.delay,
          }}
        />
      ))}

      {/* Login Form */}
      <div className="relative z-10 flex justify-center items-center flex-1 px-4 md:px-0">

        <div className="w-full max-w-md p-6 shadow-2xl rounded-2xl bg-black/70 backdrop-blur-md border border-gray-700">

          <div className="mb-6">

            <h1 className="text-center text-2xl font-bold text-white">
              Login into your account
            </h1>

            {/* Message from Get Started */}
            {loginMessage && (
              <div className="mt-4 rounded-lg border border-indigo-500/40 bg-indigo-500/10 p-3 text-center">
                <p className="text-sm text-indigo-300">
                  {loginMessage}
                </p>
              </div>
            )}

            <p className="mt-2 text-sm font-serif text-center text-gray-300">
              Enter your details below to login into your account
            </p>

          </div>

          <form
            className="space-y-4"
            onSubmit={handleSubmit}
          >

            {/* Email */}
            <div>

              <label className="label">
                <span className="label-text text-gray-300">
                  Email
                </span>
              </label>

              <input
                type="email"
                placeholder="Enter Your Email"
                name="email"
                className="input input-bordered w-full bg-gray-900/70 text-white border-gray-600"
                value={input.email}
                onChange={handleChange}
                required
              />

            </div>

            {/* Password */}
            <div className="relative">

              <label className="label">
                <span className="label-text text-gray-300">
                  Password
                </span>
              </label>

              {/* Password Input and Eye Button */}
              <div className="relative">

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter Password"
                  name="password"
                  className="input input-bordered w-full pr-10 bg-gray-900/70 text-white border-gray-600"
                  value={input.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                />

                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 text-gray-400 hover:text-white cursor-pointer"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>

              </div>

              {/* Forgot Password */}
              <div className="flex justify-end -mt-0 mb-4">

                <Link
                  to="/forgot-password"
                  className="text-sm text-indigo-400 hover:text-pink-400 underline"
                >
                  Forgot password?
                </Link>

              </div>

            </div>

            {/* Login Button */}
            <button
              type="submit"
              className="btn w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 border-0 text-white hover:scale-105 transition-transform disabled:opacity-60"
              disabled={submitting}
            >
              {submitting ? "Logging in..." : "Login"}
            </button>

            {/* Signup Link */}
            <p className="text-center text-gray-300 text-sm">

              Do not have an account?{" "}

              <Link
                to="/signup"
                state={{
                  from: redirectTo,
                  message: loginMessage,
                }}
              >
                <span className="underline cursor-pointer text-indigo-400 hover:text-pink-400">
                  Sign up
                </span>
              </Link>

            </p>

          </form>

        </div>
      </div>

      {/* Wrong Credentials Popup */}
      {errOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >

          <div
            className="w-[92%] max-w-md rounded-2xl border border-red-500/60 bg-[#101218] text-white shadow-2xl"
            style={{
              animation: "pop-in 180ms ease-out",
            }}
          >

            <div className="p-5 border-b border-white/10 bg-gradient-to-r from-red-500/20 via-pink-500/10 to-transparent rounded-t-2xl">

              <h3 className="text-lg font-semibold">
                Login failed
              </h3>

            </div>

            <div className="p-5 space-y-3">

              <p className="text-sm text-gray-300">
                {errText}
              </p>

              <p className="text-sm text-gray-300">
                Please double-check your email and password or{" "}

                <Link
                  to="/forgot-password"
                  className="underline text-indigo-400 hover:text-pink-400"
                >
                  reset your password
                </Link>.

              </p>

            </div>

            <div className="p-5 pt-0 flex gap-3 justify-end">

              <button
                className="px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 hover:bg-gray-700"
                onClick={() => setErrOpen(false)}
              >
                Close
              </button>

              <button
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:opacity-90"
                onClick={() => {
                  setErrOpen(false);

                  const el = document.querySelector(
                    'input[name="email"]'
                  );

                  el?.focus();
                }}
              >
                Try again
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default Login;
