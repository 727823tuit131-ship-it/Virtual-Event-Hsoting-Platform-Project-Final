import { Link } from "react-router-dom";
import "./Home.css";

const features = [
  {
    icon: "📅",
    title: "Smart Scheduling",
    description: "Create and manage events with date, time, and status tracking.",
    to: "/smart-scheduling"
  },
  {
    icon: "🎥",
    title: "Live Events",
    description: "Integrate live sessions using Meet, Zoom, or WebRTC.",
    to: "/live-events"
  },
  {
    icon: "🔔",
    title: "Notifications",
    description: "Get reminders and updates instantly.",
    to: "/notifications"
  },
  {
    icon: "📊",
    title: "Analytics",
    description: "Track participation and engagement easily.",
    to: "/analytics"
  }
];

export default function Home() {
  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-content">
          <h1>Virtual Event Hosting Platform</h1>
          <p className="hero-text">
            Create, manage, and attend virtual events seamlessly with real-time interaction
            and smart scheduling.
          </p>

          <div className="hero-actions">
            <Link to="/events" className="hero-button primary">
              Explore Events
            </Link>
            <Link to="/register" className="hero-button secondary">
              Get Started
            </Link>
          </div>
        </div>
      </section>

      <section className="why-section">
        <h2>Why Choose Our Platform?</h2>
        <div className="feature-grid">
          {features.map((item) => (
            <Link className="feature-card feature-link-card" to={item.to} key={item.title}>
              <div className="feature-icon">{item.icon}</div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <span className="feature-link-copy">Open page</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-cta-strip">
        <div className="cta-strip-content">
          <h2>Host Your Next Event With Confidence</h2>
          <Link to="/dashboard" className="cta-strip-button">
            Create Event
          </Link>
        </div>
      </section>
    </div>
  );
}
