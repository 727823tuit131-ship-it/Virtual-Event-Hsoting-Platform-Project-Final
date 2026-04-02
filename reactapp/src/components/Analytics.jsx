import { useEffect, useState } from "react";
import { getAnalytics, getMyCreatedEvents, getStoredUser } from "../api";
import "./Analytics.css";

export default function Analytics() {
  const user = getStoredUser();
  const [summary, setSummary] = useState({
    totalEvents: 0,
    totalAttendees: 0,
    topEvent: "No events yet"
  });
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState({ loading: true, error: "" });

  useEffect(() => {
    loadAnalytics();
  }, [user?.role]);

  const loadAnalytics = async () => {
    setStatus({ loading: true, error: "" });

    try {
      if (user?.role === "ADMIN") {
        const [analyticsResponse, createdEventsResponse] = await Promise.all([getAnalytics(), getMyCreatedEvents()]);
        setSummary(analyticsResponse.data);
        setEvents(createdEventsResponse.data || []);
      } else {
        const createdEventsResponse = await getMyCreatedEvents();
        const createdEvents = createdEventsResponse.data || [];
        const totalAttendees = createdEvents.reduce((sum, event) => sum + (event.attendees?.length || 0), 0);
        const topEvent = [...createdEvents]
          .sort((first, second) => (second.attendees?.length || 0) - (first.attendees?.length || 0))[0]?.title || "No events yet";

        setSummary({
          totalEvents: createdEvents.length,
          totalAttendees,
          topEvent
        });
        setEvents(createdEvents);
      }
      setStatus({ loading: false, error: "" });
    } catch (error) {
      setStatus({
        loading: false,
        error: error.response?.data?.message || "Unable to load analytics."
      });
    }
  };

  return (
    <div className="analytics-page">
      <section className="analytics-header">
        <div>
          <p className="section-kicker">{user?.role === "ADMIN" ? "Admin Analytics" : "Host Analytics"}</p>
          <h1>{user?.role === "ADMIN" ? "Monitor platform performance." : "Track your hosted event performance."}</h1>
          <p>
            {user?.role === "ADMIN"
              ? "Track event volume, attendance, and the best-performing session from one platform-wide view."
              : "See how the events you created are performing, how many attendees they attracted, and which session leads your lineup."}
          </p>
        </div>
        <div className="analytics-header-badge">
          <span>{user?.role === "ADMIN" ? "Live platform pulse" : "Your host pulse"}</span>
          <strong>{summary.totalAttendees} {user?.role === "ADMIN" ? "active joins" : "total joins"}</strong>
        </div>
      </section>

      {status.error && <p className="banner error">{status.error}</p>}
      {status.loading && <p className="loading-copy">Loading analytics...</p>}

      {!status.loading && (
        <>
          <section className="analytics-grid">
            <article className="analytics-card analytics-card-primary">
              <span className="analytics-label">Total Events</span>
              <strong>{summary.totalEvents}</strong>
              <p>{user?.role === "ADMIN" ? "Sessions currently available across the platform." : "Sessions published from your host account."}</p>
            </article>
            <article className="analytics-card analytics-card-secondary">
              <span className="analytics-label">Total Attendees</span>
              <strong>{summary.totalAttendees}</strong>
              <p>{user?.role === "ADMIN" ? "Combined join count across all published events." : "Combined join count across the events you created."}</p>
            </article>
            <article className="analytics-card analytics-card-accent">
              <span className="analytics-label">Top Event</span>
              <strong>{summary.topEvent}</strong>
              <p>{user?.role === "ADMIN" ? "Highest-performing session by attendee count." : "Your strongest event by attendee count."}</p>
            </article>
          </section>

          <section className="leaderboard">
            <div className="leaderboard-head">
              <div>
                <h2>{user?.role === "ADMIN" ? "Event Leaderboard" : "Hosted Event Leaderboard"}</h2>
                <p>Sorted by attendee count.</p>
              </div>
              <div className="leaderboard-pill">{user?.role === "ADMIN" ? "Top sessions first" : "Your strongest sessions first"}</div>
            </div>

            <div className="leaderboard-list">
              {[...events]
                .sort((first, second) => (second.attendees?.length || 0) - (first.attendees?.length || 0))
                .map((item, index) => (
                  <article className="leaderboard-row" key={item.id}>
                    <div className="leaderboard-rank">{index + 1}</div>
                    <div className="leaderboard-copy">
                      <h3>{item.title}</h3>
                      <p>{item.organizerName}</p>
                      <span>{new Date(item.dateTime).toLocaleString()}</span>
                    </div>
                    <strong className="leaderboard-count">{item.attendees?.length || 0} attendees</strong>
                  </article>
                ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
