import { Link } from "react-router-dom";
import Dashboard from "./Dashboard";
import "./Admin.css";

export default function AdminDashboard() {
  return (
    <div className="admin-page">
      <section className="admin-banner">
        <div>
          <p className="section-kicker">Admin Dashboard</p>
          <h1>Oversee the entire event platform.</h1>
          <p>Admins can create events, delete any event, inspect global metrics, and jump straight into analytics.</p>
        </div>

        <div className="admin-actions">
          <Link to="/analytics" className="hero-button primary">
            Open Analytics
          </Link>
          <Link to="/events" className="hero-button secondary">
            View Public Events
          </Link>
        </div>
      </section>

      <Dashboard />
    </div>
  );
}
