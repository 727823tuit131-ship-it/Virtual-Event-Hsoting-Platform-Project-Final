import axios from "axios";

const STORAGE_KEY = "virtual_event_user";

export const getStoredUser = () => {
  const rawUser = localStorage.getItem(STORAGE_KEY);

  if (rawUser) {
    try {
      return JSON.parse(rawUser);
    } catch (error) {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  const legacyEmail = localStorage.getItem("email");
  const legacyRole = localStorage.getItem("role");
  const legacyId = localStorage.getItem("userId");
  const legacyName = localStorage.getItem("user");

  if (!legacyEmail || !legacyRole) {
    return null;
  }

  return {
    id: legacyId,
    name: legacyName || "",
    email: legacyEmail,
    role: legacyRole
  };
};

export const saveUser = (user) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  localStorage.setItem("userId", user.id ?? "");
  localStorage.setItem("email", user.email ?? "");
  localStorage.setItem("role", user.role ?? "");
  localStorage.setItem("user", user.name ?? "");
};

export const clearUser = () => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem("userId");
  localStorage.removeItem("email");
  localStorage.removeItem("role");
  localStorage.removeItem("user");
};

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json"
  }
});

api.interceptors.request.use((config) => {
  const user = getStoredUser();

  if (user?.email && user?.role) {
    config.headers["X-User-Email"] = user.email;
    config.headers["X-User-Role"] = user.role;
  }

  return config;
});

export const registerUser = (payload) => api.post("/auth/register", payload);
export const loginUser = (payload) => api.post("/auth/login", payload);

const createSlug = (value) => {
  const slug = (value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "event";
};

export const getEventLinkUrl = (event) => {
  if (!event) {
    return "#";
  }

  if (!event.id) {
    return "#";
  }

  if (event.eventLink && event.eventLink.trim()) {
    const trimmedLink = event.eventLink.trim();
    if (!trimmedLink.includes("virtualevents.local/session/")) {
      return trimmedLink;
    }
  }

  return `${window.location.origin}/event-room/${event.id}/${createSlug(event.title)}`;
};

export const hasEventLinkAccess = (event) => getEventLinkUrl(event) !== "#";

export const getEvents = () => api.get("/events");
export const getEventById = (eventId) => api.get(`/events/${eventId}`);
export const createEvent = (payload) => api.post("/events", payload);
export const updateEvent = (eventId, payload) => api.put(`/events/${eventId}`, payload);
export const joinEvent = (eventId) => api.post(`/events/${eventId}/join`);
export const participateInEvent = (eventId) => api.post(`/events/${eventId}/participate`);
export const submitEventFeedback = (eventId, payload) => api.post(`/events/${eventId}/feedback`, payload);
export const getMyCreatedEvents = () => api.get("/events/my-created");
export const getMyJoinedEvents = () => api.get("/events/my-joined");
export const deleteEvent = (eventId) => api.delete(`/events/${eventId}`);
export const getAnalytics = () => api.get("/events/analytics");

export default api;
