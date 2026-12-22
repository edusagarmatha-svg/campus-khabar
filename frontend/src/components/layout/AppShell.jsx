import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";

function navClass({ isActive }) {
  return isActive ? "nav-link nav-link--active" : "nav-link";
}

function NavSection({ title, children }) {
  return (
    <div className="sidebar-section">
      <div className="sidebar-section-title">{title}</div>
      <nav className="sidebar-nav" aria-label={title}>
        {children}
      </nav>
    </div>
  );
}

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";

  async function handleLogout() {
    // Leave the protected area before clearing the session so RequireAuth
    // cannot redirect to the login screen first.
    navigate("/", { replace: true });
    await logout();
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-title">Campus Kabar</div>
          <div className="sidebar-subtitle">Newsroom console</div>
        </div>

        <NavSection title="Content">
          <NavLink to="/admin" end className={navClass}>
            Dashboard
          </NavLink>
          <NavLink to="/admin/posts" className={navClass}>
            Posts
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin/review" className={navClass}>
              Review queue
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin/pages" className={navClass}>
              Pages
            </NavLink>
          )}
        </NavSection>

        <NavSection title="Organization">
          <NavLink to="/admin/categories" className={navClass}>
            Categories
          </NavLink>
          <NavLink to="/admin/programs" className={navClass}>
            Programs
          </NavLink>
          <NavLink to="/admin/media" className={navClass}>
            Media
          </NavLink>
        </NavSection>

        {isAdmin && (
          <NavSection title="Administration">
            <NavLink to="/admin/staff" className={navClass}>
              Users
            </NavLink>
            <NavLink to="/admin/settings" className={navClass}>
              Settings
            </NavLink>
          </NavSection>
        )}

        <div className="sidebar-footer">
          <NavLink to="/" className="sidebar-footer-link">
            View public site
          </NavLink>
        </div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <div className="topbar-user">
            <span className="topbar-user-name">{user?.name}</span>
            <span className="topbar-user-role">{user?.role}</span>
          </div>
          <button
            type="button"
            className="button button--secondary button--small"
            onClick={handleLogout}
          >
            Log out
          </button>
        </header>
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
