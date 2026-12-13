
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import {
  HeartPulse,
  CalendarDays,
  Bot,
  Activity,
  ShieldCheck,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  UserRound,
} from "lucide-react";

const Login = ({ onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isRegister && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const endpoint = isRegister
        ? "/auth/register"
        : "/auth/login";

      const payload = isRegister
        ? { name, email, password }
        : { email, password };

      const res = await api.post(endpoint, payload);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      onLogin();
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (isRegister
            ? "Registration failed. Please try again."
            : "Login failed. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <header className="login-brand">
        <div className="login-brand-icon">
          <HeartPulse size={34} />
        </div>

        <div>
          <h2>
            Smart <span>Healthcare</span>
          </h2>
          <p>Your Health, Our Priority</p>
        </div>
      </header>

      <div className="login-security">
        <ShieldCheck size={18} />
        Secure & Trusted
      </div>

      <main className="login-layout">
        <section className="login-intro">
          <span className="login-tag">
            SMART HEALTHCARE PLATFORM
          </span>

          <h1>
            Your Health.
            <br />
            <span>Our Priority.</span>
          </h1>

          <p className="login-intro-text">
            Access your personalized healthcare dashboard and
            manage your healthcare journey with ease.
          </p>

          <div className="login-features">
            <div className="login-feature">
              <div className="login-feature-icon">
                <CalendarDays size={23} />
              </div>
              <div>
                <h3>Book Appointments</h3>
                <p>Find doctors and manage visits</p>
              </div>
            </div>

            <div className="login-feature">
              <div className="login-feature-icon">
                <Bot size={23} />
              </div>
              <div>
                <h3>AI Health Assistant</h3>
                <p>Get instant healthcare guidance</p>
              </div>
            </div>

            <div className="login-feature">
              <div className="login-feature-icon">
                <Activity size={23} />
              </div>
              <div>
                <h3>Smart Health Management</h3>
                <p>Keep track of your appointments</p>
              </div>
            </div>
          </div>

          <div className="login-tagline">
            Better Care. A Healthier You.
          </div>
        </section>

        <section className="login-card">
          <div className="login-card-logo">
            <HeartPulse size={36} />
          </div>

          <h2>
            {isRegister ? "Create Account" : "Welcome Back!"}
          </h2>

          <p className="login-card-subtitle">
            {isRegister
              ? "Join Smart Healthcare as a patient"
              : "Login to your healthcare account"}
          </p>

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <>
                <label className="login-label">Full Name</label>

                <div className="login-input-wrap">
                  <UserRound size={19} />
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </>
            )}

            <label className="login-label">Email Address</label>

            <div className="login-input-wrap">
              <Mail size={19} />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <label className="login-label">Password</label>

            <div className="login-input-wrap">
              <LockKeyhole size={19} />

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />

              <button
                type="button"
                className="login-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            {isRegister && (
              <>
                <label className="login-label">
                  Confirm Password
                </label>

                <div className="login-input-wrap">
                  <LockKeyhole size={19} />

                  <input
                    type={
                      showConfirmPassword ? "text" : "password"
                    }
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) =>
                      setConfirmPassword(e.target.value)
                    }
                    minLength={6}
                    required
                  />

                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </>
            )}

            {error && (
              <div className="login-error">{error}</div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading
                ? isRegister
                  ? "Creating Account..."
                  : "Signing In..."
                : isRegister
                ? "Create Patient Account"
                : "Login to Dashboard"}

              {!loading && <ArrowRight size={20} />}
            </button>
          </form>

          <div className="login-card-footer">
            <ShieldCheck size={16} />
            Your account is protected with secure authentication
          </div>

          <div className="mt-5 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {isRegister
                ? "Already have an account?"
                : "New to Smart Healthcare?"}
            </p>

            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError("");
              }}
              className="mt-2 font-semibold text-teal-600 transition hover:text-teal-700 dark:text-teal-400"
            >
              {isRegister
                ? "Login Instead"
                : "Register as a Patient"}
            </button>
          </div>
        </section>
      </main>

      <footer className="login-footer">
        © 2026 Smart Healthcare · AI-Powered Healthcare Management
      </footer>
    </div>
  );
};

export default Login;
