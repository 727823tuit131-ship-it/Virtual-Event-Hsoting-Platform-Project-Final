import React, { useEffect, useState } from "react";
import { getEvents } from "../api";
import "./Notifications.css";

const Notifications = () => {
  const email = localStorage.getItem("email");
  const role = localStorage.getItem("role");
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const response = await getEvents();
      const events = response.data || [];
      const list = [];
      const now = new Date();
      const recentWindowInMs = 7 * 24 * 60 * 60 * 1000;

      events.forEach((event) => {
        const eventTime = new Date(event.dateTime);
        const isRecent = Math.abs(now - eventTime) <= recentWindowInMs;

        if (event.attendees?.includes(email) && eventTime > now && eventTime - now <= 60 * 60 * 1000) {
          list.push({
            type: "reminder",
            text: `Reminder: "${event.title}" starts at ${eventTime.toLocaleTimeString()}`,
            time: eventTime
          });
        }

        if ((role === "ADMIN" || role === "HOST") && event.createdBy === email && isRecent) {
          list.push({
            type: "created",
            text: `You created "${event.title}"`,
            time: eventTime
          });
        }

        if (event.attendees?.includes(email) && isRecent) {
          list.push({
            type: "joined",
            text: `You joined "${event.title}"`,
            time: eventTime
          });
        }
      });

      list.sort((a, b) => b.time - a.time);
      setNotifications(list.slice(0, 10));
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="notifications-page">
      <section className="notifications-header">
        <div>
          <p className="section-kicker">Notifications</p>
          <h1>Notifications</h1>
          <p className="subtitle">Event reminders and important updates</p>
        </div>
      </section>

      {notifications.length === 0 ? (
        <div className="empty">No notifications right now</div>
      ) : (
        <div className="notification-list">
          {notifications.map((item, index) => (
            <div key={index} className={`notification-card ${item.type}`}>
              <span className="icon">
                {item.type === "reminder" && "R"}
                {item.type === "created" && "C"}
                {item.type === "joined" && "J"}
              </span>

              <div className="content">
                <p>{item.text}</p>
                <small>{item.time.toLocaleString()}</small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
