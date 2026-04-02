import { useEffect, useMemo, useState } from "react";
import { getEventLinkUrl, getEvents, getStoredUser, joinEvent } from "../api";
import { getEventStatus } from "./EventStatus";
import "./Events.css";

export default function Events() {
  const user = getStoredUser();
  const canAttend = user?.role === "USER" || user?.role === "HOST" || user?.role === "ADMIN";
  const [events, setEvents] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState({ loading: true, error: "", success: "" });

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    setStatus({ loading: true, error: "", success: "" });

    try {
      const response = await getEvents();
      setEvents(response.data || []);
      setStatus({ loading: false, error: "", success: "" });
    } catch (error) {
      setStatus({
        loading: false,
        error: error.response?.data?.message || "Unable to load events.",
        success: ""
      });
    }
  };

  const filteredEvents = useMemo(() => {
    const searchValue = query.trim().toLowerCase();
    if (!searchValue) {
      return events;
    }
    return events.filter((item) =>
      [item.title, item.description, item.organizerName].some((value) => (value || "").toLowerCase().includes(searchValue))
    );
  }, [events, query]);

  const handleJoin = async (eventId) => {
    if (!user?.email) {
      setStatus((current) => ({
        ...current,
        error: "Login first to join an event.",
        success: ""
      }));
      return;
    }

    if (!canAttend) {
      setStatus((current) => ({
        ...current,
        error: "Only signed-in users, hosts, and admins can join events.",
        success: ""
      }));
      return;
    }

    try {
      await joinEvent(eventId);
      setStatus((current) => ({
        ...current,
        success: "You joined the event successfully.",
        error: ""
      }));
      loadEvents();
    } catch (error) {
      setStatus((current) => ({
        ...current,
        error: error.response?.data?.message || "Could not join event.",
        success: ""
      }));
    }
  };

  return (
    <div className="events-page">
      <section className="events-header">
        <div>
          <p className="section-kicker">Events Page</p>
          <h1>Discover upcoming virtual sessions.</h1>
          <p>Browse everything scheduled on the platform, then join as an attendee with one click.</p>
        </div>

        <input
          className="search-box"
          type="search"
          placeholder="Search by title, description, or organizer"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </section>

      {status.error && <p className="banner error">{status.error}</p>}
      {status.success && <p className="banner success">{status.success}</p>}
      {status.loading && <p className="loading-copy">Loading events...</p>}

      <div className="events-grid">
        {!status.loading &&
          filteredEvents.map((item) => {
            const alreadyJoined = item.attendees?.includes(user?.email);
            const eventStatus = getEventStatus(item.dateTime);
            const isCompleted = eventStatus === "Completed";
            const disableJoin = !canAttend || alreadyJoined || isCompleted;
            const eventLinkUrl = getEventLinkUrl(item);

            return (
              <article className="event-card" key={item.id}>
                <div className="event-card-top">
                  <span className="event-date">{new Date(item.dateTime).toLocaleString()}</span>
                  <span className="event-count">{item.attendees?.length || 0} attending</span>
                </div>

                <span className={`event-tag ${isCompleted ? "created-tag" : eventStatus === "Live" ? "joined-tag" : ""}`}>
                  {eventStatus}
                </span>

                <h2>{item.title}</h2>
                <p>{item.description}</p>

                <div className="event-card-bottom">
                  <div>
                    <strong>Organizer</strong>
                    <span>{item.organizerName}</span>
                  </div>
                  <a href={eventLinkUrl} target="_blank" rel="noreferrer" className="inline-link">
                    Open Link
                  </a>
                </div>

                <button
                  type="button"
                  className="gradient-button"
                  disabled={disableJoin}
                  onClick={() => handleJoin(item.id)}
                >
                  {alreadyJoined ? "Joined" : isCompleted ? "Completed" : canAttend ? "Join Event" : "View Only"}
                </button>
              </article>
            );
          })}
      </div>

      {!status.loading && filteredEvents.length === 0 && (
        <div className="empty-state">
          <h3>No matching events found.</h3>
          <p>Try another search term or create a new event from the dashboard.</p>
        </div>
      )}
    </div>
  );
}
