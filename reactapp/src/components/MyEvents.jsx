import { useEffect, useState } from "react";
import { getMyCreatedEvents, getMyJoinedEvents, getStoredUser } from "../api";
import "./Events.css";

const eventImageThemes = [
  {
    keywords: ["code", "coding", "developer", "hack", "software", "tech", "programming"],
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80"
  },
  {
    keywords: ["music", "concert", "dj", "song", "band", "audio"],
    image:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80"
  },
  {
    keywords: ["design", "art", "creative", "ui", "ux", "brand"],
    image:
      "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80"
  },
  {
    keywords: ["business", "startup", "marketing", "sales", "finance", "pitch"],
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80"
  },
  {
    keywords: ["workshop", "training", "learning", "class", "course", "study"],
    image:
      "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1200&q=80"
  },
  {
    keywords: ["game", "gaming", "esports", "play"],
    image:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80"
  },
  {
    keywords: ["health", "fitness", "wellness", "yoga", "care"],
    image:
      "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1200&q=80"
  },
  {
    keywords: ["webinar", "meeting", "conference", "seminar", "talk", "session"],
    image:
      "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80"
  }
];

const defaultEventImage =
  "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80";

const getEventImage = (event) => {
  const searchableText = `${event.title || ""} ${event.description || ""}`.toLowerCase();
  return eventImageThemes.find((theme) => theme.keywords.some((keyword) => searchableText.includes(keyword)))?.image || defaultEventImage;
};

export default function MyEvents() {
  const user = getStoredUser();
  const [joinedEvents, setJoinedEvents] = useState([]);
  const [createdEvents, setCreatedEvents] = useState([]);
  const [status, setStatus] = useState({ loading: true, error: "" });

  useEffect(() => {
    loadMyEvents();
  }, [user?.role]);

  const loadMyEvents = async () => {
    setStatus({ loading: true, error: "" });

    try {
      const [joinedResponse, createdResponse] = await Promise.all([
        getMyJoinedEvents(),
        user?.role === "HOST" || user?.role === "ADMIN" ? getMyCreatedEvents() : Promise.resolve({ data: [] })
      ]);

      setJoinedEvents(joinedResponse.data || []);
      setCreatedEvents(createdResponse.data || []);
      setStatus({ loading: false, error: "" });
    } catch (error) {
      setStatus({
        loading: false,
        error: error.response?.data?.message || "Unable to load your events."
      });
    }
  };

  return (
    <div className="events-page">
      <section className="events-header">
        <div>
          <p className="section-kicker">My Events</p>
          <h1>Your event activity in one place.</h1>
          <p>Review the events you joined and the ones you created as a host.</p>
        </div>
      </section>

      {status.error && <p className="banner error">{status.error}</p>}
      {status.loading && <p className="loading-copy">Loading your events...</p>}

      {!status.loading && (
        <>
          {(user?.role === "USER" || user?.role === "HOST") && (
            <section className="list-section">
              <div className="list-section-heading">
                <div>
                  <p className="section-kicker">Attendance</p>
                  <h2>Joined Events</h2>
                </div>
                <span className="section-count">{joinedEvents.length}</span>
              </div>
              <div className={`events-grid my-events-grid ${joinedEvents.length === 1 ? "single-event-grid" : ""}`}>
                {joinedEvents.map((item) => (
                  <article className="event-card compact my-event-card joined-card" key={`joined-${item.id}`}>
                    <div className="event-cover-frame">
                      <img className="event-cover-image" src={getEventImage(item)} alt={`${item.title} event cover`} />
                      <div className="event-cover-overlay" />
                    </div>
                    <div className="my-event-card-top">
                      <span className="event-date">{new Date(item.dateTime).toLocaleString()}</span>
                      <span className="event-tag joined-tag">Joined</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <div className="my-event-card-footer">
                      <div className="event-meta-block">
                        <span className="meta-label">Organizer</span>
                        <strong>{item.organizerName}</strong>
                      </div>
                      <div className="event-meta-block">
                        <span className="meta-label">Attendees</span>
                        <strong>{item.attendees?.length || 0}</strong>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              {joinedEvents.length === 0 && (
                <div className="empty-state">
                  <h3>No joined events yet.</h3>
                  <p>Visit the Events page and join a session to see it here.</p>
                </div>
              )}
            </section>
          )}

          {(user?.role === "HOST" || user?.role === "ADMIN") && (
            <section className="list-section">
              <div className="list-section-heading">
                <div>
                  <p className="section-kicker">{user?.role === "ADMIN" ? "Control Center" : "Hosting"}</p>
                  <h2>{user?.role === "ADMIN" ? "Managed Events" : "Created Events"}</h2>
                </div>
                <span className="section-count">{createdEvents.length}</span>
              </div>
              <div className={`events-grid my-events-grid ${createdEvents.length === 1 ? "single-event-grid" : ""}`}>
                {createdEvents.map((item) => (
                  <article className="event-card compact my-event-card created-card" key={`created-${item.id}`}>
                    <div className="event-cover-frame">
                      <img className="event-cover-image" src={getEventImage(item)} alt={`${item.title} event cover`} />
                      <div className="event-cover-overlay" />
                    </div>
                    <div className="my-event-card-top">
                      <span className="event-date">{new Date(item.dateTime).toLocaleString()}</span>
                      <span className="event-tag created-tag">{user?.role === "ADMIN" ? "Managed" : "Created"}</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <div className="my-event-card-footer">
                      <div className="event-meta-block">
                        <span className="meta-label">Organizer</span>
                        <strong>{item.organizerName}</strong>
                      </div>
                      <div className="event-meta-block">
                        <span className="meta-label">Attendees</span>
                        <strong>{item.attendees?.length || 0}</strong>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              {createdEvents.length === 0 && (
                <div className="empty-state">
                  <h3>No created events yet.</h3>
                  <p>Once you publish an event from the dashboard, it will appear here.</p>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
