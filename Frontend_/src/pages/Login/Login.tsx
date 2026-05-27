import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Moon, Sparkles, Sun } from "lucide-react";
import { login, register } from "../../api";
import { storeSession } from "../../session";
import { useTheme } from "../../theme";
import "./Login.css";

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  // Client-side validation keeps the form friendly before the request is sent.
  const validate = () => {
    const nextErrors: Record<string, string> = {};

    if (mode === "signup") {
      if (!username.trim()) {
        nextErrors.username = "Username is required";
      } else if (username.length < 3) {
        nextErrors.username = "Minimum 3 characters";
      }

      if (password !== confirmPassword) {
        nextErrors.confirmPassword = "Passwords do not match";
      }
    }

    if (!email) {
      nextErrors.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      nextErrors.email = "Invalid email";
    }

    if (!password) {
      nextErrors.password = "Password is required";
    } else if (password.length < 6) {
      nextErrors.password = "Minimum 6 characters";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      return;
    }

    try {
      setLoading(true);
      setErrors({});

      if (mode === "login") {
        const data = await login({ email, password });

        storeSession(data.userId, data.isAdmin, data.token);

        navigate(data.isAdmin ? "/admin" : "/problems");
        return;
      }

      await register({ username, email, password });
      setMode("login");
      setErrors({
        general: "Account created. Please login with your new details.",
      });
    } catch (error) {
      setErrors({
        general: error instanceof Error ? error.message : "Something went wrong",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-shell">
        <section className="login-visual">
          <div className="login-visual-backdrop" />
          <div className="login-visual-overlay" />

          <div className="login-visual-content">
            <div className="login-visual-top">
              <div>
                <h1 className="login-visual-title">
                  Build confidence
                  <br />
                  one problem at a time.
                </h1>
              </div>

              <button
                onClick={toggleTheme}
                className="app-button login-visual-theme-button"
              >
                {isDark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>

            <div className="login-visual-bottom">
              <div className="login-visual-feature-card login-visual-feature-card-primary">
                <div className="login-visual-card-header">
                  <div className="login-visual-card-icon">
                    <Sparkles size={18} />
                  </div>
                  <p className="login-visual-card-kicker">Focused practice</p>
                </div>
                <p className="login-visual-card-title">Run, submit, and improve in one flow.</p>
                <p className="login-visual-card-text">
                  Practice with custom input, track progress, and use AI guidance after accepted submissions.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="login-form-area">
          <div className="login-form-wrap">
            <div className="login-mobile-header">
              <div>
                <p className="app-kicker">Code Platform</p>
                <h1 className="login-mobile-title">
                  Start coding smart
                </h1>
              </div>

              <button
                onClick={toggleTheme}
                className="app-button app-button-secondary login-mobile-theme-button"
              >
                {isDark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>

            <div className="glass-panel login-panel">
              <p className="app-kicker">{mode === "login" ? "Welcome back" : "New account"}</p>
              <h2 className="login-panel-title">
                {mode === "login" ? "Log in to continue building." : "Create your coding space."}
              </h2>
              <p className="login-panel-text app-muted">
                {mode === "login"
                  ? "Pick up where you left off and keep your streak moving."
                  : "Create an account to practice, submit, and track your progress."}
              </p>

              <div className="login-mode-switch">
                <button
                  onClick={() => setMode("login")}
                  className={`login-mode-button ${mode === "login" ? "active" : ""}`}
                >
                  Login
                </button>

                <button
                  onClick={() => setMode("signup")}
                  className={`login-mode-button ${mode === "signup" ? "active" : ""}`}
                >
                  Sign Up
                </button>
              </div>

              {errors.general && (
                <div className="login-general-error">
                  {errors.general}
                </div>
              )}

              <div className="login-fields">
                {mode === "signup" && (
                  <div>
                    <input
                      placeholder="Username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="app-input"
                    />
                    {errors.username && (
                      <p className="mt-2 text-sm text-red-500">{errors.username}</p>
                    )}
                  </div>
                )}

                <div>
                  <input
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="app-input"
                  />
                  {errors.email && (
                    <p className="mt-2 text-sm text-red-500">{errors.email}</p>
                  )}
                </div>

                <div>
                  <div className="login-password-field">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="app-input login-input-with-icon"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((currentValue) => !currentValue)}
                      className="login-password-toggle"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-2 text-sm text-red-500">{errors.password}</p>
                  )}
                </div>

                {mode === "signup" && (
                  <div>
                    <div className="login-password-field">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm Password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="app-input login-input-with-icon"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword((currentValue) => !currentValue)
                        }
                        className="login-password-toggle"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="mt-2 text-sm text-red-500">
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="app-button app-button-primary login-submit-button"
              >
                {loading
                  ? "Please wait..."
                  : mode === "login"
                    ? "Login"
                    : "Create Account"}
              </button>

              <p className="login-footer app-muted">
                {mode === "login"
                  ? "Need an account?"
                  : "Already have an account?"}
                <button
                  onClick={() => setMode(mode === "login" ? "signup" : "login")}
                  className="login-footer-link"
                >
                  {mode === "login" ? "Sign up" : "Login"}
                </button>
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
