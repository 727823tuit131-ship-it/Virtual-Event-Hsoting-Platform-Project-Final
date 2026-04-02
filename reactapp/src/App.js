import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import "./App.css";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import Login from "./components/Login";
import Register from "./components/Register";
import Events from "./components/Events";
import Dashboard from "./components/Dashboard";
import MyEvents from "./components/MyEvents";
import Analytics from "./components/Analytics";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminDashboard from "./components/AdminDashboard";
import CalendarView from "./components/CalendarView";
import LiveEvents from "./components/LiveEvents";
import Notifications from "./components/Notifications";
import EventRoom from "./components/EventRoom";
import Profile from "./components/Profile";

function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/events" element={<Events />} />
          <Route path="/event-room/:eventId/:slug" element={<EventRoom />} />
          <Route path="/smart-scheduling" element={<CalendarView />} />
          <Route path="/live-events" element={<LiveEvents />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["HOST", "ADMIN", "USER"]}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-events"
            element={
              <ProtectedRoute allowedRoles={["USER", "HOST", "ADMIN"]}>
                <MyEvents />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute allowedRoles={["ADMIN", "HOST"]}>
                <Analytics />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute allowedRoles={["USER", "HOST", "ADMIN"]}>
                <Notifications />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute allowedRoles={["USER", "HOST", "ADMIN"]}>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
