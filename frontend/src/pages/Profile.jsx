
import { useSelector } from "react-redux";
import { UserRound, Mail, ShieldCheck, CalendarDays } from "lucide-react";

export default function Profile() {
  const user = useSelector((state) => state.auth.user);

  if (!user) {
    return <div className="page-message">User information unavailable.</div>;
  }

  return (
    <div className="page-container">
      <div className="page-intro">
        <h2>My Profile</h2>
        <p>View your CareerBoard account information.</p>
      </div>

      <section className="content-card profile-card">
        <div className="profile-banner">
          <div className="profile-avatar">
            {user.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div>
            <h2>{user.name}</h2>
            <p>{user.role === "admin" ? "Administrator" : "CareerBoard Member"}</p>
          </div>
        </div>

        <div className="profile-details">
          <div className="profile-detail">
            <div className="profile-detail-icon"><UserRound size={20} /></div>
            <div>
              <span>Full Name</span>
              <strong>{user.name}</strong>
            </div>
          </div>

          <div className="profile-detail">
            <div className="profile-detail-icon"><Mail size={20} /></div>
            <div>
              <span>Email Address</span>
              <strong>{user.email}</strong>
            </div>
          </div>

          <div className="profile-detail">
            <div className="profile-detail-icon"><ShieldCheck size={20} /></div>
            <div>
              <span>Account Role</span>
              <strong>{user.role === "admin" ? "Admin" : "User"}</strong>
            </div>
          </div>

          <div className="profile-detail">
            <div className="profile-detail-icon"><CalendarDays size={20} /></div>
            <div>
              <span>Member Since</span>
              <strong>
                {user.createdAt
                  ? new Date(user.createdAt).toLocaleDateString("en-IN")
                  : "Not available"}
              </strong>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
