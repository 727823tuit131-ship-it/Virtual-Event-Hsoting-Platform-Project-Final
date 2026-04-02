import { useEffect, useMemo, useState } from "react";
import { getEvents, getStoredUser } from "../api";
import "./Profile.css";

const roleCopy = {
  ADMIN: {
    kicker: "Platform Profile",
    title: "Admin Control Center",
    description: "Track platform-wide event health, moderation coverage, and overall participation."
  },
  HOST: {
    kicker: "Host Profile",
    title: "Creator Workspace",
    description: "Monitor the sessions you publish, how many people join them, and what is coming up next."
  },
  USER: {
    kicker: "Attendee Profile",
    title: "Participation Snapshot",
    description: "See the events you joined, what is coming up soon, and your recent activity at a glance."
  }
};

const formatDate = (value) => {
  if (!value) {
    return "TBA";
  }

  return new Date(value).toLocaleString();
};

const getInitials = (name, email) => {
  const source = (name || email || "U").trim();

  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "U";
};

export default function Profile() {
  const user = getStoredUser();
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState({ loading: true, error: "" });
  const imageKey = `profileImage_${user?.email || "guest"}`;
  const [avatar, setAvatar] = useState(() => localStorage.getItem(imageKey));

  useEffect(() => {
    loadProfileData();
  }, [user?.email]);

  const loadProfileData = async () => {
    setStatus({ loading: true, error: "" });

    try {
      const response = await getEvents();
      setEvents(response.data || []);
      setStatus({ loading: false, error: "" });
    } catch (error) {
      setStatus({
        loading: false,
        error: error.response?.data?.message || "Unable to load your profile."
      });
    }
  };

  const profileData = useMemo(() => {
    const email = user?.email;
    const now = new Date();
    const joinedEvents = events.filter((event) => (event.attendees || []).includes(email));
    const createdEvents = events.filter((event) => event.createdBy === email);
    const participatedEvents = events.filter((event) => (event.participants || []).includes(email));
    const upcomingJoinedEvents = joinedEvents.filter((event) => event.dateTime && new Date(event.dateTime) > now);
    const upcomingCreatedEvents = createdEvents.filter((event) => event.dateTime && new Date(event.dateTime) > now);
    const totalManagedAttendees = createdEvents.reduce((sum, event) => sum + (event.attendees?.length || 0), 0);
    const nextJoinedEvent = [...upcomingJoinedEvents].sort((first, second) => new Date(first.dateTime) - new Date(second.dateTime))[0];
    const nextCreatedEvent = [...upcomingCreatedEvents].sort((first, second) => new Date(first.dateTime) - new Date(second.dateTime))[0];
    const latestActivity = [...events]
      .filter((event) => event.createdBy === email || (event.attendees || []).includes(email) || (event.participants || []).includes(email))
      .sort((first, second) => new Date(second.dateTime || 0) - new Date(first.dateTime || 0))
      .slice(0, 4)
      .map((event) => {
        if (event.createdBy === email) {
          return `Created "${event.title}"`;
        }

        if ((event.participants || []).includes(email)) {
          return `Participated in "${event.title}"`;
        }

        return `Joined "${event.title}"`;
      });

    const baseCards = {
      ADMIN: [
        { label: "Managed Events", value: events.length, note: "All events visible across the platform" },
        { label: "Total Attendees", value: events.reduce((sum, event) => sum + (event.attendees?.length || 0), 0), note: "Combined joins across every session" },
        { label: "Upcoming Events", value: events.filter((event) => event.dateTime && new Date(event.dateTime) > now).length, note: "Sessions still scheduled ahead" },
        { label: "Top Event", value: [...events].sort((first, second) => (second.attendees?.length || 0) - (first.attendees?.length || 0))[0]?.title || "No events yet", note: "Most attended session right now" }
      ],
      HOST: [
        { label: "Created Events", value: createdEvents.length, note: "Sessions published from your account" },
        { label: "Joined Events", value: joinedEvents.length, note: "Sessions you are attending" },
        { label: "Audience Reach", value: totalManagedAttendees, note: "Total attendees across your events" },
        { label: "Next Hosted Event", value: nextCreatedEvent ? formatDate(nextCreatedEvent.dateTime) : "No upcoming event", note: nextCreatedEvent?.title || "Create a new session when ready" }
      ],
      USER: [
        { label: "Joined Events", value: joinedEvents.length, note: "Sessions you have joined so far" },
        { label: "Upcoming Joins", value: upcomingJoinedEvents.length, note: "Events you are set to attend next" },
        { label: "Participated", value: participatedEvents.length, note: "Sessions marked as attended" },
        { label: "Next Event", value: nextJoinedEvent ? formatDate(nextJoinedEvent.dateTime) : "No upcoming event", note: nextJoinedEvent?.title || "Browse the events page to join one" }
      ]
    };

    return {
      joinedEvents,
      createdEvents,
      activity: latestActivity,
      cards: baseCards[user?.role] || baseCards.USER
    };
  }, [events, user?.email, user?.role]);

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      localStorage.setItem(imageKey, reader.result);
      setAvatar(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const currentRoleCopy = roleCopy[user?.role] || roleCopy.USER;

  return (
    <div className="profile-page">
      <section className="profile-hero">
        <div className="profile-hero-copy">
          <p className="section-kicker">{currentRoleCopy.kicker}</p>
          <h1>{currentRoleCopy.title}</h1>
          <p>{currentRoleCopy.description}</p>
        </div>

        <div className="profile-identity-card">
          <div className="profile-avatar">
            {avatar ? <img src={avatar} alt={`${user?.name || user?.email} avatar`} /> : <span>{getInitials(user?.name, user?.email)}</span>}
          </div>

          <div className="profile-identity-copy">
            <h2>{user?.name || "VirtualEvents Member"}</h2>
            <p>{user?.email}</p>
            <span className={`profile-role-badge ${String(user?.role || "USER").toLowerCase()}`}>
              {user?.role || "USER"}
            </span>
          </div>

          <label className="profile-upload">
            Change Photo
            <input type="file" accept="image/*" hidden onChange={handleImageUpload} />
          </label>
        </div>
      </section>

      {status.error && <p className="banner error">{status.error}</p>}
      {status.loading && <p className="loading-copy">Loading profile...</p>}

      {!status.loading && (
        <>
          <section className="profile-stats-grid">
            {profileData.cards.map((card) => (
              <article className="profile-stat-card" key={card.label}>
                <span className="profile-stat-label">{card.label}</span>
                <strong>{card.value}</strong>
                <p>{card.note}</p>
              </article>
            ))}
          </section>

          <section className="profile-grid">
            <article className="profile-panel">
              <div className="profile-panel-head">
                <div>
                  <p className="section-kicker">Quick View</p>
                  <h3>{user?.role === "ADMIN" ? "Platform Coverage" : user?.role === "HOST" ? "Hosted Sessions" : "Joined Sessions"}</h3>
                </div>
                <span className="profile-panel-count">
                  {user?.role === "ADMIN" ? events.length : user?.role === "HOST" ? profileData.createdEvents.length : profileData.joinedEvents.length}
                </span>
              </div>

              <div className="profile-event-list">
                {(user?.role === "ADMIN" ? events : user?.role === "HOST" ? profileData.createdEvents : profileData.joinedEvents).slice(0, 4).map((event) => (
                  <div className="profile-event-row" key={event.id}>
                    <div>
                      <strong>{event.title}</strong>
                      <p>{event.organizerName}</p>
                    </div>
                    <span>{formatDate(event.dateTime)}</span>
                  </div>
                ))}
              </div>

              {(user?.role === "ADMIN" ? events : user?.role === "HOST" ? profileData.createdEvents : profileData.joinedEvents).length === 0 && (
                <div className="empty-state">
                  <h3>No events to show yet.</h3>
                  <p>{user?.role === "USER" ? "Join an event to make your profile more useful." : "Create or manage an event to populate this section."}</p>
                </div>
              )}
            </article>

            <article className="profile-panel">
              <div className="profile-panel-head">
                <div>
                  <p className="section-kicker">Recent Activity</p>
                  <h3>What you did recently</h3>
                </div>
                <span className="profile-panel-count">{profileData.activity.length}</span>
              </div>

              {profileData.activity.length === 0 ? (
                <div className="empty-state">
                  <h3>No recent activity.</h3>
                  <p>Use the platform a bit more and your recent actions will appear here.</p>
                </div>
              ) : (
                <ul className="profile-activity-list">
                  {profileData.activity.map((item, index) => (
                    <li key={`${item}-${index}`}>{item}</li>
                  ))}
                </ul>
              )}
            </article>
          </section>
        </>
      )}
    </div>
  );
}
