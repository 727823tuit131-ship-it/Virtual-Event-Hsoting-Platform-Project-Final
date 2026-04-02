import { useEffect, useMemo, useState } from "react";
import { createEvent, deleteEvent, getEventLinkUrl, getEvents, getStoredUser, joinEvent, updateEvent } from "../api";
import { getEventStatus } from "./EventStatus";
import "./Dashboard.css";

const emptyForm = {
  title: "",
  description: "",
  dateTime: "",
  organizerName: "",
  eventLink: ""
};

export default function Dashboard() {
  const user = getStoredUser();
  const [form, setForm] = useState(emptyForm);
  const [editingEventId, setEditingEventId] = useState(null);
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState({ loading: true, error: "", success: "" });

  const canCreate = user?.role === "HOST" || user?.role === "ADMIN";
  const canDeleteAll = user?.role === "ADMIN";
  const canAttend = user?.role === "USER" || user?.role === "HOST" || user?.role === "ADMIN";

  useEffect(() => {
    loadDashboardData();
  }, [user?.role]);

  const loadDashboardData = async () => {
    setStatus((current) => ({ ...current, loading: true, error: "", success: "" }));

    try {
      const response = await getEvents();
      setEvents(response.data || []);
      setStatus((current) => ({ ...current, loading: false }));
    } catch (error) {
      setStatus({
        loading: false,
        error: error.response?.data?.message || "Unable to load dashboard data.",
        success: ""
      });
    }
  };

  const metrics = useMemo(() => {
    const totalAttendees = events.reduce((count, item) => count + (item.attendees?.length || 0), 0);
    return {
      totalEvents: events.length,
      totalAttendees
    };
  }, [events]);

  const handleFormChange = ({ target }) => {
    setForm((current) => ({
      ...current,
      [target.name]: target.value
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingEventId(null);
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setStatus((current) => ({ ...current, error: "", success: "" }));

    try {
      if (editingEventId) {
        await updateEvent(editingEventId, form);
        setStatus((current) => ({ ...current, success: "Event updated successfully." }));
      } else {
        await createEvent(form);
        setStatus((current) => ({ ...current, success: "Event created successfully." }));
      }
      resetForm();
      loadDashboardData();
    } catch (error) {
      setStatus((current) => ({
        ...current,
        error: error.response?.data?.message || (editingEventId ? "Could not update event." : "Could not create event.")
      }));
    }
  };

  const handleJoin = async (eventId) => {
    try {
      await joinEvent(eventId);
      setStatus((current) => ({ ...current, success: "Event joined successfully.", error: "" }));
      loadDashboardData();
    } catch (error) {
      setStatus((current) => ({
        ...current,
        error: error.response?.data?.message || "Could not join event.",
        success: ""
      }));
    }
  };

  const handleDelete = async (eventId) => {
    try {
      await deleteEvent(eventId);
      if (editingEventId === eventId) {
        resetForm();
      }
      setStatus((current) => ({ ...current, success: "Event deleted successfully.", error: "" }));
      loadDashboardData();
    } catch (error) {
      setStatus((current) => ({
        ...current,
        error: error.response?.data?.message || "Could not delete event.",
        success: ""
      }));
    }
  };

  const handleEdit = (eventToEdit) => {
    setEditingEventId(eventToEdit.id);
    setForm({
      title: eventToEdit.title || "",
      description: eventToEdit.description || "",
      dateTime: eventToEdit.dateTime ? eventToEdit.dateTime.slice(0, 16) : "",
      organizerName: eventToEdit.organizerName || "",
      eventLink: eventToEdit.eventLink?.includes("/event-room/") ? "" : eventToEdit.eventLink || ""
    });
    setStatus((current) => ({ ...current, error: "", success: "" }));
  };

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div>
          <p className="section-kicker">Role-Aware Workspace</p>
          <h1>{user?.role === "ADMIN" ? "Admin Dashboard" : "Event Dashboard"}</h1>
          <p>
            {user?.role === "USER"
              ? "Browse available sessions and attend the virtual events that match your interests."
              : user?.role === "HOST"
                ? "Create sessions on the left and join any event while still managing the ones you host."
                : "Manage the platform with full control over creation, joining, deletion, and analytics visibility."}
          </p>
        </div>

        <div className="dashboard-metrics">
          <article className="metric-tile">
            <span>Total Events</span>
            <strong>{metrics.totalEvents}</strong>
          </article>
          <article className="metric-tile">
            <span>Total Attendees</span>
            <strong>{metrics.totalAttendees}</strong>
          </article>
        </div>
      </section>

      <section className="dashboard-grid">
        <div className="dashboard-panel">
          <div className="panel-heading">
            <h2>{canCreate ? (editingEventId ? "Edit Event" : "Create Event") : "Attendee Access"}</h2>
            <p>
              {canCreate
                ? editingEventId
                  ? "Update the event details below and save the revised session information."
                  : "Publish a new virtual event with title, description, schedule, organizer, and meeting link."
                : "Users can browse available events here and attend them directly."}
            </p>
          </div>

          {canCreate ? (
            <form className="event-form" onSubmit={handleCreate}>
              <div className="form-intro-card">
                <span className="form-intro-kicker">Event Composer</span>
                <p>{editingEventId ? "Revise the session details and save your changes." : "Shape the event details below and publish a session that feels ready for attendees."}</p>
              </div>

              <label className="event-field">
                <span className="field-label">Title</span>
                <input name="title" value={form.title} onChange={handleFormChange} placeholder="Launch Day Keynote" required />
              </label>
              <label className="event-field">
                <span className="field-label">Description</span>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  placeholder="What attendees should expect"
                  rows="4"
                  required
                />
              </label>
              <label className="event-field">
                <span className="field-label">Date & Time</span>
                <input type="datetime-local" name="dateTime" value={form.dateTime} onChange={handleFormChange} required />
              </label>
              <label className="event-field">
                <span className="field-label">Organizer Name</span>
                <input name="organizerName" value={form.organizerName} onChange={handleFormChange} placeholder="Host or team name" required />
              </label>
              <label className="event-field">
                <span className="field-label">Event Link</span>
                <input
                  name="eventLink"
                  value={form.eventLink}
                  onChange={handleFormChange}
                  placeholder="Leave blank to auto-generate a link"
                />
              </label>
              <div className="form-actions">
                <button type="submit" className="gradient-button">
                  {editingEventId ? "Update Event" : "Create Event"}
                </button>
                {editingEventId && (
                  <button type="button" className="secondary-action-button" onClick={resetForm}>
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          ) : (
            <div className="empty-panel">
              <h3>Attendee mode is active</h3>
              <p>You can browse the live event list on this dashboard and attend any session that interests you.</p>
            </div>
          )}
        </div>

        <div className="dashboard-panel">
          <div className="panel-heading">
            <h2>{user?.role === "ADMIN" ? "All Events" : "Available Events"}</h2>
            <p>
              {user?.role === "HOST"
                ? "Hosts can create events, join any event, and still identify the ones they created."
                : user?.role === "ADMIN"
                  ? "Admins can inspect every event, join sessions for review, and remove events when needed."
                : user?.role === "USER"
                  ? "Attend any upcoming session from this list and track your status instantly."
                  : "Track event activity, attendee counts, and available actions in one responsive list."}
            </p>
          </div>

          {status.error && <p className="banner error">{status.error}</p>}
          {status.success && <p className="banner success">{status.success}</p>}
          {status.loading && <p className="loading-copy">Loading events...</p>}

          {!status.loading && events.length === 0 && (
            <div className="empty-panel">
              <h3>No events yet</h3>
              <p>Create your first event or check back once sessions are available.</p>
            </div>
          )}

          <div className="event-stack">
            {events.map((item) => {
              const isJoined = item.attendees?.includes(user?.email);
              const isOwner = item.createdBy === user?.email;
              const eventStatus = getEventStatus(item.dateTime);
              const isCompleted = eventStatus === "Completed";
              const canDelete = canDeleteAll;
              const canEdit = user?.role === "ADMIN" || (user?.role === "HOST" && isOwner);
              const showJoin = canAttend;
              const eventLinkUrl = getEventLinkUrl(item);

              return (
                <article className="dashboard-event-card" key={item.id}>
                  <div className="event-copy">
                    <div className="event-meta">
                      <span>{new Date(item.dateTime).toLocaleString()}</span>
                      <span>{item.organizerName}</span>
                    </div>
                    <p className="section-kicker">{eventStatus}</p>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    {isOwner && <p className="section-kicker">Created by you</p>}
                    <a href={eventLinkUrl} target="_blank" rel="noreferrer" className="event-link">
                      Open event link
                    </a>
                  </div>

                  <div className="event-actions">
                    <span className="attendee-pill">{item.attendees?.length || 0} attendees</span>
                    <div className="event-action-row">
                      {showJoin && (
                        <button type="button" className="join-button" disabled={isJoined || isCompleted} onClick={() => handleJoin(item.id)}>
                          {isJoined ? "Joined" : isCompleted ? "Completed" : "Join"}
                        </button>
                      )}

                      {canEdit && (
                        <button type="button" className="edit-button" onClick={() => handleEdit(item)}>
                          Edit
                        </button>
                      )}

                      {canDelete && (
                        <button type="button" className="delete-button" onClick={() => handleDelete(item.id)}>
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
