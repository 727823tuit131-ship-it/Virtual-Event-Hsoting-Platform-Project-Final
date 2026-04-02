export const getEventStatus = (dateTime) => {
  if (!dateTime) return "Upcoming";

  const now = new Date();
  const eventDate = new Date(dateTime);

  if (eventDate > now) return "Upcoming";

  const diffMinutes = Math.abs(now - eventDate) / (1000 * 60);

  if (diffMinutes <= 60) return "Live";

  return "Completed";
};