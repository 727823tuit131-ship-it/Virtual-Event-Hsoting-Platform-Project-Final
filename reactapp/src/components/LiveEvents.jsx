import { useEffect, useState } from "react";
import { getEvents, hasEventLinkAccess } from "../api";
import "./LiveEvents.css";

const isLiveEvent = (event) => {
  if (!hasEventLinkAccess(event) || !event?.dateTime) {
    return false;
  }

  const now = new Date();
  const eventTime = new Date(event.dateTime);
  if (eventTime > now) {
    return false;
  }

  const differenceInMinutes = (now - eventTime) / (1000 * 60);
  return differenceInMinutes >= 0 && differenceInMinutes <= 60;
};

export default function LiveEvents() {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState({ loading: true, error: "" });

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    setStatus({ loading: true, error: "" });

    try {
      const response = await getEvents();
      setEvents(response.data || []);
      setStatus({ loading: false, error: "" });
    } catch (error) {
      setStatus({
        loading: false,
        error: error.response?.data?.message || "Unable to load live events."
      });
    }
  };

  const liveEvents = events.filter(isLiveEvent);

  return (
    <div className="live-events-page">
      <section className="live-events-header">
        <p className="section-kicker">Live Events</p>
        <h1>Sessions happening across the platform.</h1>
        <p>Use this view to scan event activity and jump into sessions that are currently relevant.</p>
      </section>

      <section className="live-events-shell">
        {status.error && <p className="banner error">{status.error}</p>}
        {status.loading && <p className="loading-copy">Loading live events...</p>}

        {!status.loading && !status.error && liveEvents.length > 0 ? (
          <div className="live-events-grid">
            {liveEvents.map((event) => (
              <article className="live-event-card" key={event.id}>
                <div className="live-event-head">
                  <span className="live-event-meta">{new Date(event.dateTime).toLocaleString()}</span>
                  <span className="live-state">Live</span>
                </div>
                <h2>{event.title}</h2>
                <p>{event.description}</p>
                <span className="live-event-meta">{event.organizerName}</span>
              </article>
            ))}
          </div>
        ) : !status.loading && !status.error ? (
          <div className="live-events-empty">
            <h3>No live events right now.</h3>
            <p>Check back when a session is active, or browse upcoming events from the Events page.</p>
          </div>
        ) : null}
      </section>
    </div>
  );
}
