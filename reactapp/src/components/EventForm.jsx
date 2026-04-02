import { useState } from "react";
import { createEvent } from "../api";

export default function EventForm({ setEvents }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    dateTime: "",        // ✅ MATCH BACKEND
    organizerName: "",   // ✅ MATCH BACKEND
    eventLink: ""        // ✅ MATCH BACKEND
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        ...form,
        attendees: []      // ✅ REQUIRED BY BACKEND
      };

      const res = await createEvent(payload);

      // 🔥 Update dashboard immediately
      setEvents((prev) => [...prev, res.data]);

      alert("Event created successfully");

      setForm({
        title: "",
        description: "",
        dateTime: "",
        organizerName: "",
        eventLink: ""
      });
    } catch (error) {
      console.error(error);
      alert("Failed to create event");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="event-form">

      <input
        name="title"
        placeholder="Event Title"
        value={form.title}
        onChange={handleChange}
        required
      />

      <textarea
        name="description"
        placeholder="Event Description"
        value={form.description}
        onChange={handleChange}
        required
      />

      <input
        type="datetime-local"
        name="dateTime"   // ✅ MUST BE dateTime
        value={form.dateTime}
        onChange={handleChange}
        required
      />

      <input
        name="organizerName"
        placeholder="Organizer Name"
        value={form.organizerName}
        onChange={handleChange}
        required
      />

      <input
        name="eventLink"
        placeholder="Event Link"
        value={form.eventLink}
        onChange={handleChange}
      />

      <button type="submit">Create Event</button>
    </form>
  );
}