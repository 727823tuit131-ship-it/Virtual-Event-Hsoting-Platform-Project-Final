import React, { useEffect, useState } from "react";
import { getEvents } from "../api";
import { getEventStatus } from "./EventStatus";
import "./CalendarView.css";

const CalendarView = () => {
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
        error: error.response?.data?.message || "Unable to load calendar events."
      });
    }
  };

  return (
    <div className="calendar-page">
      <section className="calendar-header">
        <div>
          <p className="section-kicker">Smart Scheduling</p>
          <h1>Event Calendar</h1>
          <p className="subtitle">Browse the event timeline and keep track of upcoming sessions.</p>
        </div>
      </section>

      {status.error && <p className="banner error">{status.error}</p>}
      {status.loading && <p className="loading-copy">Loading calendar...</p>}

      <div className="agenda-list">
        {!status.loading && events.map((event) => (
          <div key={event.id} className="agenda-card">
            <div className="agenda-date">
              {event.dateTime
                ? new Date(event.dateTime).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short"
                  })
                : "TBA"}
            </div>

            <div className="agenda-info">
              <h3>{event.title}</h3>
              <p>{event.organizerName || "Unknown Organizer"}</p>
            </div>

            <span className={`agenda-badge ${getEventStatus(event.dateTime).toLowerCase()}`}>
              {getEventStatus(event.dateTime)}
            </span>
          </div>
        ))}
      </div>

      {!status.loading && !status.error && events.length === 0 && (
        <div className="empty-state">
          <h3>No events scheduled yet.</h3>
          <p>Create an event from the dashboard to see it on the calendar.</p>
        </div>
      )}
    </div>
  );
};

export default CalendarView;
