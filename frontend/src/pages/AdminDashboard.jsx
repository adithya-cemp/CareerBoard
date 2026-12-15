
import { Users, BriefcaseBusiness, TrendingUp, ShieldCheck } from "lucide-react";
import { useGetAdminDashboardQuery } from "../features/api/apiSlice";

function AdminStat({ title, value, icon: Icon, color }) {
  return (
    <div className="stat-card">
      <div>
        <p>{title}</p>
        <h2>{value ?? 0}</h2>
      </div>
      <div className="stat-icon" style={{ color, background: `${color}15` }}>
        <Icon size={23} />
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { data, isLoading, isError } = useGetAdminDashboardQuery();

  if (isLoading) {
    return <div className="page-message">Loading admin dashboard...</div>;
  }

  if (isError) {
    return (
      <div className="error-message">
        Unable to load admin dashboard. Check your admin permissions.
      </div>
    );
  }

  const statistics = data?.statistics || {};
  const statusCounts = statistics.applicationStatusCounts || [];

  return (
    <div className="page-container">
      <div className="page-intro">
        <h2>Platform Overview</h2>
        <p>Monitor CareerBoard's overall usage and activity.</p>
      </div>

      <div className="stats-grid">
        <AdminStat
          title="Total Users"
          value={statistics.totalUsers}
          icon={Users}
          color="#4F46E5"
        />

        <AdminStat
          title="Total Applications"
          value={statistics.totalApplications}
          icon={BriefcaseBusiness}
          color="#0EA5E9"
        />

        <AdminStat
          title="Application Statuses"
          value={statusCounts.length}
          icon={TrendingUp}
          color="#10B981"
        />

        <AdminStat
          title="Admin Access"
          value="Active"
          icon={ShieldCheck}
          color="#8B5CF6"
        />
      </div>

      <section className="content-card">
        <div className="card-heading">
          <div>
            <h3>Application Status Overview</h3>
            <p>Aggregate platform-wide application statistics.</p>
          </div>
        </div>

        {statusCounts.length === 0 ? (
          <div className="empty-state">No application statistics available.</div>
        ) : (
          <div className="admin-status-list">
            {statusCounts.map((item) => (
              <div className="admin-status-row" key={item._id}>
                <strong>{item._id}</strong>
                <span>{item.count}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="content-card">
        <div className="card-heading">
          <div>
            <h3>Recently Registered Users</h3>
            <p>Latest five user registrations.</p>
          </div>
        </div>

        {data?.recentUsers?.length ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Registered</th>
                </tr>
              </thead>
              <tbody>
                {data.recentUsers.map((user) => (
                  <tr key={user._id}>
                    <td><strong>{user.name}</strong></td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>
                      {new Date(user.createdAt).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">No users registered yet.</div>
        )}
      </section>
    </div>
  );
}
