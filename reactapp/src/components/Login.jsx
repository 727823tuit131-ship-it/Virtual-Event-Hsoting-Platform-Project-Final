import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginUser, saveUser } from "../api";
import "./Auth.css";

const getRedirectPath = (role, fallbackPath) => {
  if (fallbackPath) {
    return fallbackPath;
  }
  if (role === "ADMIN") {
    return "/admin";
  }
  if (role === "HOST") {
    return "/dashboard";
  }
  return "/dashboard";
};

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = ({ target }) => {
    setForm((current) => ({
      ...current,
      [target.name]: target.value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await loginUser(form);
      saveUser(response.data);
      navigate(getRedirectPath(response.data.role, location.state?.from));
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Invalid email or password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <p className="auth-kicker">Welcome Back</p>
        <h1>Sign in to manage your events.</h1>
        <p className="auth-copy">Use your registered email and role-aware account to continue.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
          </label>

          <label>
            Password
            <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Enter password" required />
          </label>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="submit-button" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Login"}
          </button>
        </form>

        <p className="auth-footer">
          No account yet? <Link to="/register">Create one</Link>
        </p>
        <p className="auth-note">Default admin: admin@virtualevents.com / admin123</p>
      </div>
    </div>
  );
}
