import { Link, NavLink, useNavigate } from "react-router-dom";
import { clearUser, getStoredUser } from "../api";
import "./Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();
  const user = getStoredUser();

  const handleLogout = () => {
    clearUser();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <Link to="/" className="nav-brand">
        VirtualEvents
      </Link>

      <nav className="nav-links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/events">Events</NavLink>
        {user?.email && <NavLink to="/dashboard">Dashboard</NavLink>}
        {user?.email && <NavLink to="/my-events">My Events</NavLink>}
        {user?.email && <NavLink to="/profile">Profile</NavLink>}
        {user?.role === "ADMIN" && <NavLink to="/admin">Admin</NavLink>}
        {(user?.role === "ADMIN" || user?.role === "HOST") && <NavLink to="/analytics">Analytics</NavLink>}
      </nav>

      <div className="nav-actions">
        {user?.email ? (
          <>
            <div className="nav-user">
              <span>{user.name || user.email}</span>
              <small>{user.role}</small>
            </div>
            <button type="button" className="nav-button secondary" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-button secondary">
              Login
            </Link>
            <Link to="/register" className="nav-button primary">
              Register
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
