
import { Menu, Bell } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/applications": "My Applications",
  "/skills": "Skill Tracker",
  "/goals": "Career Goals",
  "/interviews": "Interviews",
  "/activities": "Reminders",
  "/profile": "My Profile",
  "/admin": "Admin Dashboard",
};

export default function Header({ onMenuClick }) {
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);
  const navigate = useNavigate();

  const title = pageTitles[location.pathname] || "CareerBoard";

  return (
    <header className="header">
      <div className="header-left">
        <button className="menu-button" onClick={onMenuClick}>
          <Menu size={22} />
        </button>

        <div>
          <h1>{title}</h1>
          <p>Welcome back, {user?.name || "User"}!</p>
        </div>
      </div>

      <div className="header-right">
        <button
          className="header-icon"
          aria-label="Notifications"
          title="Reminders"
          onClick={() => navigate("/activities")}
        >
          <Bell size={20} />
        </button>

        <div className="header-avatar">
          {user?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>
      </div>
    </header>
  );
}
