import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../api";
import "./Auth.css";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "USER"
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getRegistrationError = (requestError) => {
    const responseData = requestError.response?.data;

    if (typeof responseData === "string" && responseData.trim()) {
      return responseData;
    }

    if (responseData?.message) {
      return responseData.message;
    }

    if (requestError.code === "ERR_NETWORK") {
      return "Cannot reach the server. Make sure the Spring backend is running on http://localhost:8080.";
    }

    return "Registration failed. Please try again.";
  };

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
      await registerUser(form);
      navigate("/login");
    } catch (requestError) {
      setError(getRegistrationError(requestError));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <p className="auth-kicker">Create Account</p>
        <h1>Join the virtual event workspace.</h1>
        <p className="auth-copy">Register as a host to publish events or as a user to attend and track sessions.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Full Name
            <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Your name" required />
          </label>

          <label>
            Email
            <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
          </label>

          <label>
            Password
            <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Minimum 4 characters" required />
          </label>

          <label>
            Role
            <select name="role" value={form.role} onChange={handleChange}>
              <option value="USER">USER</option>
              <option value="HOST">HOST</option>
            </select>
          </label>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="submit-button" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="auth-footer">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
