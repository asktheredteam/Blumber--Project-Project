import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";

import InputField from "../../../components/shared/InputField.jsx";
import SocialButton from "../../../components/shared/SocialButton.jsx";
import LoadingSpinner from "../../../components/shared/LoadingSpinner.jsx";

import logoImg from "../../../assets/Applogo.jpeg";
import "../../../styles/auth/LoginForm.css";

import { useProfile } from "../../../LandingPage/ProfileFolder/ProfileContext.jsx";

const DEV_SESSION_KEY = "ghrems-dev-session";

function LoginForm() {
  // 1. Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  // 2. Access the shared profile context
  const { loadProfile, clearProfile } = useProfile();

  // 3. Navigation
  const navigate = useNavigate();
  const location = useLocation();

  const API_BASE = import.meta.env.VITE_API_BASE_URL || "";
  const isDevelopment = import.meta.env.DEV;

  // 4. Navigate after successful login
  const navigateAfterLogin = () => {
    const destination = location.state?.from;

    const returnPath = destination
      ? `${destination.pathname}${destination.search || ""}${destination.hash || ""}`
      : "/landing";

    navigate(returnPath, { replace: true });
  };

  // 5. Development-only dashboard access
  const handleDevelopmentAccess = () => {
    clearProfile();

    sessionStorage.setItem(DEV_SESSION_KEY, "true");

    navigateAfterLogin();
  };

  const handleGoogleLogin = () => {
    console.warn("Google login is not configured yet.");
  };

  const handleFacebookLogin = () => {
    console.warn("Facebook login is not configured yet.");
  };

  const handleSubmit = async (event) => {
    event?.preventDefault();
    if (!email || !password) {
      setError("Please fill in all the fields.");
      return;
    }
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/users/login/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      // STEP 2: Check whether authentication succeeded
      if (!response.ok) {
        throw new Error(data.error || data.message || "Login failed.");
      }

      // STEP 3: Confirm that Django returned an access token
      if (!data.access) {
        throw new Error("Login succeeded without an access token.");
      }

      // STEP 4: Clear the previous user's profile
      clearProfile();

      // STEP 5: Save the new user's authentication tokens
      localStorage.setItem("accessToken", data.access);

      if (data.refresh) {
        localStorage.setItem("refreshToken", data.refresh);
      } else {
        localStorage.removeItem("refreshToken");
      }

      // STEP 6: Fetch the actual user's profile
      // The result is stored in the shared ProfileContext.
      await loadProfile();

      // STEP 7: Show successful login message
      setError("");
      setSuccess("Login successful! Redirecting...");

      // STEP 8: Navigate to the dashboard
      setTimeout(navigateAfterLogin, 1500);
    } catch (err) {
      console.error("Login error:", err);

      if (err.message === "Failed to fetch") {
        setError("Cannot connect to server. Check your connection.");
      } else {
        setError(err.message || "Something went wrong. Try again.");
      }
    } finally {
      setLoading(false);
    }
  };
  // Keep your existing JSX return below this point.
  return (
    <>
      {loading && (
        <div className="login-loading-overlay">
          <LoadingSpinner />
        </div>
      )}
      <div className="login-page-wrapper">
        <div className="login-card">
          <div className="card-header">
            <div className="login-logo">
              <Link to="/">
                <img src={logoImg} alt="Bisajo" />
              </Link>
            </div>

            <h2 className="welcome-heading">Welcome Back</h2>
            <p className="welcome-subheading">
              Log in to continue with Bisajo.
            </p>
          </div>

          <div className="auth-form">
            <InputField
              type="email"
              placeholder="Email Address"
              iconClass="email-icon"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <InputField
              type="password"
              placeholder="Password"
              iconClass="lock-icon"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <div className="remember-forgot">
              <label className="remember-me">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
              <a href="#" className="forgot-password">
                Forgot Password?
              </a>
            </div>

            {error && <p className="status-msg error">{error}</p>}
            {success && <p className="status-msg success">{success}</p>}

            <button
              className="submit-btn"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <span>Logging in... ⏳</span>
              ) : (
                <span>Log In &rarr;</span>
              )}
            </button>
            <Link to="/landing" className="dev-preview-link">
              {isDevelopment && (
                <button
                  className="dev-preview-btn"
                  type="button"
                  onClick={handleDevelopmentAccess}
                >
                  Open dashboard preview (development only)
                </button>
              )}
            </Link>
            <div className="divider">
              <span className="divider-line"></span>
              <span className="divider-text">or Continue with</span>
              <span className="divider-line"></span>
            </div>

            <div className="social-login">
              <SocialButton iconClass="google" onClick={handleGoogleLogin} />
              <SocialButton
                iconClass="facebook"
                onClick={handleFacebookLogin}
              />
            </div>

            <p className="account-toggle">
              Don't have an account?{" "}
              <a
                href="#"
                className="signup-link"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/SignUp");
                }}
              >
                Sign Up
              </a>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

export default LoginForm;
