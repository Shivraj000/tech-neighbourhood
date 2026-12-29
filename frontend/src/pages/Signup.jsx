
import React, { useMemo, useState } from "react";
import Signuplogo from "../assets/Signuplogo.jpg";
import Signuplogosmall from "../assets/Signuplogosmall.jpg";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, CheckCircle2, AlertCircle } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";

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

const Signup = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  // Duplicate email modal state
  const [dupeOpen, setDupeOpen] = useState(false);
  const [dupeEmail, setDupeEmail] = useState("");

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

  // Password validation
  const passwordsMatch =
    confirmPassword.length > 0 &&
    user.password === confirmPassword;

  const passwordsDoNotMatch =
    confirmPassword.length > 0 &&
    user.password !== confirmPassword;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setUser((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "email" && dupeOpen) {
      setDupeOpen(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent signup if passwords do not match
    if (user.password !== confirmPassword) {
      toast.error("The passwords do not match. Please check both entries.");
      return;
    }

    try {
      setSubmitting(true);

      // Only send the original user object to the backend
      const { data } = await axios.post(
        "http://localhost:8000/api/v1/user/register",
        user,
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      if (data?.success) {
        toast.success(
          data?.message ?? "Registered successfully"
        );

        navigate("/login");
      } else {
        toast.error(data?.message ?? "Signup failed");
      }

    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong";

      console.error(msg);
      toast.error(msg);

      // Open popup if email already exists
      if (String(msg).toLowerCase().includes("email already")) {
        setDupeEmail(user.email);
        setDupeOpen(true);
      }

    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="relative z-10 flex flex-col md:flex-row items-center md:justify-center md:gap-0 h-auto md:h-screen md:overflow-hidden"
      style={{
        paddingTop: "2rem",
        overscrollBehavior: "none",
        touchAction: "manipulation",
      }}
    >

      {/* Starfield styles - Same as Login */}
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

      {/* Fixed Star Background */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-[#090a0f] pointer-events-none">

        {/* Background Stars */}
        {stars.map((s) => (
          <div
            key={s.id}
            className="star"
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

      </div>

      {/* Image Section */}
      <div className="relative z-10 flex justify-center md:flex-1 mb-6 md:mb-0">

        <img
          src={Signuplogosmall}
          alt="Signup Small"
          className="block md:hidden w-[250px] rounded-xl shadow-lg object-cover"
        />

        <img
          src={Signuplogo}
          alt="Signup"
          className="hidden md:block w-[400px] lg:w-[450px] rounded-xl shadow-lg object-cover"
        />

      </div>

      {/* Form Section */}
      <div className="relative z-10 flex justify-center items-center flex-1 px-4 md:px-0 md:self-center">

        <div className="w-full max-w-md p-6 shadow-2xl rounded-2xl bg-black/70 backdrop-blur-md border border-gray-700">

          <div className="mb-6">

            <h1 className="text-center text-2xl font-bold text-white">
              Create an account
            </h1>

            <p className="mt-2 text-sm font-serif text-center text-gray-300">
              Enter your details below to create your account
            </p>

          </div>

          <form
            className="space-y-4"
            onSubmit={handleSubmit}
          >

            {/* First Name and Last Name */}
            <div className="flex gap-3">

              <div className="flex-1">

                <label className="label">
                  <span className="label-text text-gray-300">
                    First Name
                  </span>
                </label>

                <input
                  type="text"
                  placeholder="First Name"
                  name="firstName"
                  value={user.firstName}
                  onChange={handleChange}
                  className="input input-bordered w-full bg-gray-900/70 text-white border-gray-600"
                  required
                />

              </div>

              <div className="flex-1">

                <label className="label">
                  <span className="label-text text-gray-300">
                    Last Name
                  </span>
                </label>

                <input
                  type="text"
                  placeholder="Last Name"
                  name="lastName"
                  value={user.lastName}
                  onChange={handleChange}
                  className="input input-bordered w-full bg-gray-900/70 text-white border-gray-600"
                  required
                />

              </div>

            </div>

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
                value={user.email}
                onChange={handleChange}
                className="input input-bordered w-full bg-gray-900/70 text-white border-gray-600"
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

              <div className="relative">

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a Password"
                  name="password"
                  value={user.password}
                  onChange={handleChange}
                  className="input input-bordered w-full pr-12 bg-gray-900/70 text-white border-gray-600"
                  required
                  minLength={6}
                />

                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-10 text-gray-400 hover:text-white transition-colors"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>

              </div>

            </div>

            {/* Confirm Password */}
            <div>

              <label className="label">
                <span className="label-text text-gray-300">
                  Confirm Password
                </span>
              </label>

              <div className="relative">

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`input input-bordered w-full pr-12 bg-gray-900/70 text-white ${
                    passwordsDoNotMatch
                      ? "border-red-500 focus:border-red-500"
                      : passwordsMatch
                      ? "border-emerald-500 focus:border-emerald-500"
                      : "border-gray-600"
                  }`}
                  required
                  minLength={6}
                  aria-invalid={passwordsDoNotMatch}
                />

                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-10 text-gray-400 hover:text-white transition-colors"
                  onClick={() =>
                    setShowConfirmPassword((prev) => !prev)
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  aria-pressed={showConfirmPassword}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>

              </div>

              {/* Password Match Feedback */}
              {passwordsDoNotMatch && (
                <p className="mt-2 flex items-start gap-2 text-xs text-red-400">
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  <span>
                    The passwords do not match. Please ensure both entries are identical.
                  </span>
                </p>
              )}

              {passwordsMatch && (
                <p className="mt-2 flex items-center gap-2 text-xs text-emerald-400">
                  <CheckCircle2 size={15} />
                  Passwords match.
                </p>
              )}

            </div>

            {/* Signup Button */}
            <button
              type="submit"
              className="btn w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 border-0 text-white hover:scale-105 transition-transform disabled:opacity-60 disabled:cursor-not-allowed"
              disabled={submitting || !passwordsMatch}
            >
              {submitting ? "Signing up..." : "Sign Up"}
            </button>

            {/* Login Link */}
            <p className="text-center text-gray-300 text-sm">

              Already have an account?{" "}

              <Link to="/login">
                <span className="underline cursor-pointer text-indigo-400 hover:text-pink-400">
                  Sign in
                </span>
              </Link>

            </p>

          </form>

        </div>
      </div>

      {/* Duplicate Email Modal */}
      {dupeOpen && (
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
                Email already in use
              </h3>

            </div>

            <div className="p-5 space-y-3">

              <p className="text-sm text-gray-300">
                The email{" "}
                <span className="text-red-400 font-medium">
                  {dupeEmail}
                </span>{" "}
                is already registered.
              </p>

              <p className="text-sm text-gray-300">
                Please try a{" "}
                <span className="font-medium text-white">
                  different email
                </span>{" "}
                or{" "}

                <Link
                  to="/login"
                  className="underline text-indigo-400 hover:text-pink-400"
                >
                  sign in
                </Link>{" "}

                if this is your account.
              </p>

            </div>

            <div className="p-5 pt-0 flex gap-3 justify-end">

              <button
                type="button"
                className="px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 hover:bg-gray-700"
                onClick={() => setDupeOpen(false)}
              >
                Close
              </button>

              <button
                type="button"
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:opacity-90"
                onClick={() => {
                  setDupeOpen(false);

                  const el = document.querySelector(
                    'input[name="email"]'
                  );

                  el?.focus();
                }}
              >
                Try another email
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default Signup;
