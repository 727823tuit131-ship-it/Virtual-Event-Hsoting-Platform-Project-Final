import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getEvents, joinEvent } from "../api";
import "./EventDetails.css";

/* 🔹 EVENT STATUS LOGIC */
const getEventStatus = (dateTime) => {
  if (!dateTime) return "Upcoming";

  const now = new Date();
  const eventDate = new Date(dateTime);

  if (eventDate > now) return "Upcoming";

  const diffMinutes = Math.abs(now - eventDate) / (1000 * 60);
  if (diffMinutes <= 60) return "Live";

  return "Completed";
};

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvent();
  }, []);

  const fetchEvent = async () => {
    try {
      const res = await getEvents();
      const found = res.data.find(e => e.id.toString() === id);
      setEvent(found);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    const userId = localStorage.getItem("userId");

    if (!userId) {
      alert("Please login to join the event");
      navigate("/login");
      return;
    }

    try {
      await joinEvent(event.id, userId);
      alert("Successfully joined the event!");
      fetchEvent();
    } catch {
      alert("You may have already joined this event");
    }
  };

  if (loading) return <p className="loading">Loading event...</p>;
  if (!event) return <p className="loading">Event not found</p>;

  const userId = String(localStorage.getItem("userId"));
  const joined = event.attendees?.map(String).includes(userId);

  const status = getEventStatus(event.dateTime);

  return (
    <div className="event-details-page">
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back to Events
      </button>

      <div className="details-card">
        <img
          src="https://images.unsplash.com/photo-1540575467063-178a50c2df87"
          alt="event"
        />

        <div className="details-content">
          <h1>{event.title || "Untitled Event"}</h1>

          {/* 🔹 STATUS BADGE */}
          <span className={`status-badge ${status.toLowerCase()}`}>
            {status}
          </span>

          <p className="desc">
            {event.description || "No description available"}
          </p>

          <p><b>Organizer:</b> {event.organizerName || "Unknown"}</p>

          <p>
            <b>Date:</b>{" "}
            {event.dateTime
              ? new Date(event.dateTime).toLocaleString()
              : "Date TBA"}
          </p>

          <p>
            <b>Attendees:</b> {event.attendees?.length || 0}
          </p>

          {/* 🔹 JOIN / LIVE BUTTON */}
          {status === "Live" && event.eventLink ? (
            <a
              href={event.eventLink}
              target="_blank"
              rel="noreferrer"
              className="join-btn live"
            >
              🔴 Join Live Event
            </a>
          ) : (
            <button
              className={`join-btn ${joined ? "disabled" : ""}`}
              onClick={handleJoin}
              disabled={joined || status === "Completed"}
            >
              {joined
                ? "Already Joined"
                : status === "Completed"
                ? "Event Completed"
                : "Join Event"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventDetails;