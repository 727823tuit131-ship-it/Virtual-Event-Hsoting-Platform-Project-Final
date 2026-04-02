import EventCard from "./EventCard";
import "./EventList.css";

export default function EventList({ events = [] }) {
  if (events.length === 0) {
    return <p style={{ textAlign: "center" }}>No events available</p>;
  }

  return (
    <div className="event-list">
      {events.map(event => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}