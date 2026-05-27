import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, Moon, Shield, Sun } from "lucide-react";
import { clearSession, isAdminUser } from "../../session";
import { useTheme } from "../../theme";
import "./Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();

  const isAdmin = isAdminUser();
  const [open, setOpen] = useState(false);

  const navItems = useMemo(
    () => [
      { label: "Contests", path: "/contests" },
      { label: "Problems", path: "/problems" },
      { label: "Practice", path: "/practice" },
      ...(!isAdmin ? [{ label: "Profile", path: "/profile" }] : []),
    ],
    [isAdmin],
  );

  const handleLogout = () => {
    clearSession();
    window.location.href = "/login";
  };

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  return (
    <header className="navbar-shell">
      <div className="app-container">
        <div className="glass-panel navbar-bar">
          <button
            onClick={() => navigate("/problems")}
            className="navbar-brand"
          >
            <div className="navbar-brand-mark">
              <span className="text-lg font-black">C</span>
            </div>

            <div>
              <p className="text-lg font-bold tracking-tight">Code Platform</p>
              <p className="text-sm app-muted">
                Practice with speed, clarity, and rhythm
              </p>
            </div>
          </button>

          <div className="navbar-actions">
            <nav className="navbar-links">
              {navItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`navbar-link ${isActive(item.path) ? "active" : ""}`}
                >
                  {item.label}
                </button>
              ))}

              {isAdmin && (
                <div className="navbar-admin">
                  <button
                    onClick={() => setOpen((currentValue) => !currentValue)}
                    className="navbar-link"
                  >
                    <Shield size={16} />
                    Admin
                    <ChevronDown size={16} className={open ? "rotate-180" : ""} />
                  </button>

                  {open && (
                    <div className="app-card navbar-admin-menu">
                      {[
                        { label: "Dashboard", path: "/admin" },
                        { label: "Add Problem", path: "/admin/add" },
                        { label: "Schedule Contest", path: "/admin/contests" },
                        { label: "Manage Tags", path: "/admin/tags" },
                      ].map((item) => (
                        <button
                          key={item.path}
                          onClick={() => {
                            navigate(item.path);
                            setOpen(false);
                          }}
                          className="navbar-admin-item"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </nav>

            <button
              onClick={toggleTheme}
              className="app-button app-button-secondary navbar-icon-button"
              title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button
              onClick={handleLogout}
              className="app-button app-button-danger navbar-logout"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
