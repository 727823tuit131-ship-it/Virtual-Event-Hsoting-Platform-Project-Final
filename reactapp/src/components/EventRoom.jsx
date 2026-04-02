import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getEventById, getStoredUser, joinEvent, participateInEvent } from "../api";
import Feedback from "./Feedback";
import "./EventRoom.css";

const getEventStatus = (dateTime) => {
  if (!dateTime) {
    return "Upcoming";
  }

  const now = new Date();
  const eventDate = new Date(dateTime);

  if (eventDate > now) {
    return "Upcoming";
  }

  const differenceInMinutes = (now - eventDate) / (1000 * 60);
  if (differenceInMinutes <= 60) {
    return "Live";
  }

  return "Completed";
};

const getEventCover = (event) => {
  const gallery = [
    "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1200&q=80"
  ];

  const seed = (event?.title || "")
    .split("")
    .reduce((total, character) => total + character.charCodeAt(0), 0);

  return gallery[seed % gallery.length];
};

const getPrimaryAction = (event, eventStatus, joined, participated) => {
  const isExternalLink = Boolean(event?.eventLink) && !event.eventLink.includes("/event-room/");

  if (eventStatus === "Live" && isExternalLink) {
    return {
      as: "button",
      action: "external-live",
      disabled: !joined,
      requiresJoin: !joined,
      label: participated ? "Open Live Session" : "Join Live Session"
    };
  }

  if (eventStatus === "Live" && joined) {
    return {
      as: "button",
      action: "participate",
      disabled: false,
      label: participated ? "Entered Event Room" : "Enter Event Room"
    };
  }

  if (eventStatus === "Completed") {
    return {
      as: "button",
      disabled: true,
      label: "Event Completed"
    };
  }

  return {
    as: "button",
    action: "join",
    disabled: joined,
    label: joined ? "Already Joined" : "Join Event"
  };
};

export default function EventRoom() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const user = getStoredUser();
  const [event, setEvent] = useState(null);
  const [status, setStatus] = useState({ loading: true, error: "", success: "" });

  useEffect(() => {
    loadEvent();
  }, [eventId]);

  const loadEvent = async () => {
    setStatus({ loading: true, error: "", success: "" });

    try {
      const response = await getEventById(eventId);
      setEvent(response.data || null);
      setStatus({ loading: false, error: "", success: "" });
    } catch (error) {
      setStatus({
        loading: false,
        error: error.response?.data?.message || "Unable to load the event page.",
        success: ""
      });
    }
  };

  const handleJoin = async () => {
    if (!user?.email) {
      navigate("/login");
      return;
    }

    try {
      await joinEvent(event.id);
      setStatus((current) => ({
        ...current,
        error: "",
        success: "You joined the event successfully."
      }));
      loadEvent();
    } catch (error) {
      setStatus((current) => ({
        ...current,
        error: error.response?.data?.message || "Could not join this event.",
        success: ""
      }));
    }
  };

  const handleParticipate = async () => {
    if (!user?.email) {
      navigate("/login");
      return;
    }

    try {
      await participateInEvent(event.id);
      setStatus((current) => ({
        ...current,
        error: "",
        success: "Participation recorded successfully."
      }));
      loadEvent();
    } catch (error) {
      setStatus((current) => ({
        ...current,
        error: error.response?.data?.message || "Could not record participation.",
        success: ""
      }));
    }
  };

  const handleExternalLiveSession = async () => {
    if (!user?.email) {
      navigate("/login");
      return;
    }

    if (!joined) {
      setStatus((current) => ({
        ...current,
        error: "Join the event first before opening the live session link.",
        success: ""
      }));
      return;
    }

    try {
      if (!participated) {
        await participateInEvent(event.id);
      }

      window.open(event.eventLink, "_blank", "noopener,noreferrer");
      setStatus((current) => ({
        ...current,
        error: "",
        success: "Live session opened and participation recorded."
      }));
      loadEvent();
    } catch (error) {
      setStatus((current) => ({
        ...current,
        error: error.response?.data?.message || "Could not record participation. The live session was not opened.",
        success: ""
      }));
    }
  };

  if (status.loading) {
    return <div className="event-room-page"><p className="loading-copy">Loading event page...</p></div>;
  }

  if (!event) {
    return (
      <div className="event-room-page">
        <div className="event-room-card">
          <p className="banner error">{status.error || "Event not found."}</p>
          <Link className="event-room-link" to="/events">
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  const joined = event.attendees?.includes(user?.email);
  const participated = event.participants?.includes(user?.email);
  const eventStatus = getEventStatus(event.dateTime);
  const primaryAction = getPrimaryAction(event, eventStatus, joined, participated);
  const attendees = event.attendees || [];
  const participants = event.participants || [];
  const canLeaveFeedback = eventStatus === "Completed" && participated;
  const feedbackEntries = event.feedbackEntries || [];
  const hasSubmittedFeedback = feedbackEntries.some((entry) => entry.participantEmail === user?.email);
  const feedbackStatusMessage = canLeaveFeedback
    ? "Your participation was recorded, so feedback is now open for you."
    : eventStatus !== "Completed"
      ? "Feedback opens only after the event is completed."
      : !joined
        ? "You did not join this event with the current account, so feedback is still locked."
        : !participated
          ? "This event is completed, but your participation was not recorded for this account."
          : "Feedback is not available right now.";

  return (
    <div className="event-room-page">
      <section className="event-room-hero">
        <div className="event-room-cover">
          <img className="event-room-cover-image" src={getEventCover(event)} alt={`${event.title} cover`} />
          <div className="event-room-cover-overlay" />
        </div>

        <div className="event-room-hero-content">
          <div>
            <p className="section-kicker">Event Room</p>
            <h1>{event.title}</h1>
            <p>{event.description}</p>
          </div>

          <div className="event-room-hero-meta">
            <span className={`event-room-status ${eventStatus.toLowerCase()}`}>{eventStatus}</span>
            <div className="event-room-stat">
              <span>Attendees</span>
              <strong>{attendees.length}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="event-room-card">
        {status.error && <p className="banner error">{status.error}</p>}
        {status.success && <p className="banner success">{status.success}</p>}

        <div className="event-room-grid">
          <div className="event-room-panel">
            <h2>Session Details</h2>
            <p><strong>Organizer:</strong> {event.organizerName}</p>
            <p><strong>Date & Time:</strong> {event.dateTime ? new Date(event.dateTime).toLocaleString() : "TBA"}</p>
            <p><strong>Attendees:</strong> {attendees.length}</p>
            <p><strong>Participants:</strong> {participants.length}</p>
            <p><strong>Room Link:</strong> <span className="event-room-link-text">{event.eventLink || window.location.href}</span></p>
          </div>

          <div className="event-room-panel">
            <h2>Actions</h2>
            <p>
              {eventStatus === "Live"
                ? "This session is live now. Attendees can use this room to confirm details and jump into the meeting."
                : "This event room is ready to share with attendees before the session starts."}
            </p>
            <button
              type="button"
              className="gradient-button"
              disabled={primaryAction.disabled}
              onClick={
                primaryAction.action === "participate"
                  ? handleParticipate
                  : primaryAction.action === "external-live"
                    ? handleExternalLiveSession
                    : handleJoin
              }
            >
              {primaryAction.label}
            </button>
            {primaryAction.requiresJoin && (
              <p className="event-room-helper">
                Join this event first to unlock the external live session link and feedback eligibility.
              </p>
            )}
            <p className="event-room-helper">
              {participated
                ? "Your participation has been recorded for this session."
                : "Only users who actually participate in the session should be allowed to leave feedback later."}
            </p>
            <Link className="event-room-link" to="/events">
              Browse All Events
            </Link>
          </div>
        </div>

        <div className="event-room-attendees">
          <div className="event-room-attendees-head">
            <div>
              <p className="section-kicker">Attendee List</p>
              <h2>Who's in this session</h2>
            </div>
            <span className="event-room-attendee-count">{attendees.length}</span>
          </div>

          {attendees.length > 0 ? (
            <div className="event-room-attendee-list">
              {attendees.map((attendee) => (
                <div className="event-room-attendee" key={attendee}>
                  <div className="event-room-attendee-avatar">
                    {(attendee || "U").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <strong>{attendee}</strong>
                    <p>Registered attendee</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="event-room-empty">
              <h3>No attendees yet.</h3>
              <p>Share this room link and the first attendees will appear here.</p>
            </div>
          )}
        </div>

        <div className="event-room-feedback-gate">
          <div>
            <p className="section-kicker">Feedback Access</p>
            <h2>Who can leave feedback?</h2>
            <p>
              Feedback should open only after the event is completed and only for users whose own participation was recorded.
            </p>
            <p className="event-room-helper">{feedbackStatusMessage}</p>
          </div>
          <div className={`event-room-feedback-status ${canLeaveFeedback ? "allowed" : "locked"}`}>
            {canLeaveFeedback ? "Feedback Unlocked" : "Feedback Locked"}
          </div>
        </div>

        {canLeaveFeedback && !hasSubmittedFeedback && (
          <Feedback eventId={event.id} onSubmitted={loadEvent} />
        )}

        {feedbackEntries.length > 0 && (
          <div className="event-room-feedback-list">
            <div className="event-room-feedback-list-head">
              <div>
                <p className="section-kicker">Responses</p>
                <h2>Participant Feedback</h2>
              </div>
              <span className="event-room-attendee-count">{feedbackEntries.length}</span>
            </div>

            <div className="event-room-feedback-cards">
              {feedbackEntries
                .slice()
                .sort((first, second) => new Date(second.submittedAt) - new Date(first.submittedAt))
                .map((entry, index) => (
                  <article className="event-room-feedback-card" key={`${entry.participantEmail}-${index}`}>
                    <div className="event-room-feedback-card-top">
                      <strong>{entry.participantEmail}</strong>
                      <span>{entry.rating}/5</span>
                    </div>
                    <p>{entry.comment}</p>
                    <small>{new Date(entry.submittedAt).toLocaleString()}</small>
                  </article>
                ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
