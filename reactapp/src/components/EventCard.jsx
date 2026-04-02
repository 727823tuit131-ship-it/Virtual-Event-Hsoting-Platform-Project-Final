import "./EventCard.css";

export default function EventCard({ event }) {
  const eventDate = new Date(event.date);

  return (
    <div className="event-card">
      <h3>{event.title}</h3>
      <p>{event.description}</p>

      <div className="event-meta">
        <span>📅 {eventDate.toLocaleString()}</span>
        <a
          href={event.meetingLink}
          target="_blank"
          rel="noreferrer"
          className="join-btn"
        >
          Join Event
        </a>
      </div>
    </div>
  );
}