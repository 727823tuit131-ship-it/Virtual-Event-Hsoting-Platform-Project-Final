import React, { useEffect, useState } from "react";
import { deleteEvent, getEvents } from "../api";
import "./Admin.css";

const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setError("");

    try {
      const res = await getEvents();
      setEvents(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch events.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (eventId) => {
    if (!window.confirm("Delete this event permanently?")) return;

    try {
      await deleteEvent(eventId);
      setEvents((currentEvents) => currentEvents.filter((event) => event.id !== eventId));
      alert("Event deleted");
    } catch {
      alert("Delete failed");
    }
  };

  if (loading) {
    return <p className="loading">Loading...</p>;
  }

  return (
    <div className="admin-page">
      <h1>Admin - Manage Events</h1>
      <p className="admin-subtitle">
        View and delete all events in the system
      </p>

      {error && <p className="banner error">{error}</p>}

      <div className="admin-table">
        {events.length === 0 && <p>No events found</p>}

        {events.map((event) => (
          <div key={event.id} className="admin-event-row">
            <span className="event-title">{event.title}</span>

            <button
              className="delete-btn"
              onClick={() => handleDelete(event.id)}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminEvents;
