
import { useGetDashboardQuery } from "../features/api/apiSlice";
import {
  BriefcaseBusiness,
  Clock3,
  CalendarDays,
  Trophy,
  XCircle,
  TrendingUp
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

const COLORS = ["#4F46E5", "#818CF8", "#F59E0B", "#10B981", "#EF4444", "#64748B", "#A78BFA"];

function StatCard({ title, value, icon: Icon, color }) {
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

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

export default function Dashboard() {
  const { data, isLoading, isError, error } = useGetDashboardQuery();

  if (isLoading) {
    return <div className="page-message">Loading your dashboard...</div>;
  }

  if (isError) {
    return (
      <div className="error-message">
        {error?.data?.message || "Unable to load dashboard."}
      </div>
    );
  }

  const statistics = data?.statistics || {};
  const reminders = data?.reminders || {};

  const statusData = Object.entries(statistics.statusDistribution || {})
    .map(([name, value]) => ({ name, value }));

  const monthlyData = (statistics.monthlyApplications || []).map((item) => ({
    month: new Date(item._id.year, item._id.month - 1).toLocaleDateString(
      "en-IN",
      { month: "short", year: "2-digit" }
    ),
    applications: item.count
  }));

  return (
    <div className="page-container">
      <div className="page-intro">
        <div>
          <h2>Your career at a glance</h2>
          <p>Track your applications and keep moving towards your goals.</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Applications"
          value={statistics.totalApplications}
          icon={BriefcaseBusiness}
          color="#4F46E5"
        />
        <StatCard
          title="In Progress"
          value={statistics.inProgress}
          icon={Clock3}
          color="#F59E0B"
        />
        <StatCard
          title="Interviews"
          value={statistics.interviews}
          icon={CalendarDays}
          color="#0EA5E9"
        />
        <StatCard
          title="Offers Received"
          value={statistics.offers}
          icon={Trophy}
          color="#10B981"
        />
        <StatCard
          title="Rejections"
          value={statistics.rejections}
          icon={XCircle}
          color="#EF4444"
        />
      </div>

      <div className="dashboard-charts">
        <section className="content-card">
          <div className="card-heading">
            <div>
              <h3>Application Activity</h3>
              <p>Your application trend over the last six months</p>
            </div>
            <TrendingUp size={20} />
          </div>

          {monthlyData.length === 0 ? (
            <div className="empty-state">No application data available yet.</div>
          ) : (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar
                    dataKey="applications"
                    fill="#4F46E5"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="content-card">
          <div className="card-heading">
            <div>
              <h3>Application Status</h3>
              <p>Distribution across your applications</p>
            </div>
          </div>

          {statusData.length === 0 ? (
            <div className="empty-state">No applications to display.</div>
          ) : (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    outerRadius={85}
                    label
                  >
                    {statusData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      <div className="dashboard-reminders">
        <section className="content-card">
          <div className="card-heading">
            <div>
              <h3>Upcoming Interviews</h3>
              <p>Your next scheduled interviews</p>
            </div>
            <CalendarDays size={20} />
          </div>

          {reminders.upcomingInterviews?.length ? (
            reminders.upcomingInterviews.map((item) => (
              <div className="reminder-item" key={item._id}>
                <div>
                  <strong>{item.company}</strong>
                  <p>{item.jobTitle} · {item.interviewType}</p>
                </div>
                <span>{formatDate(item.interviewDate)}</span>
              </div>
            ))
          ) : (
            <div className="empty-state">No upcoming interviews.</div>
          )}
        </section>

        <section className="content-card">
          <div className="card-heading">
            <div>
              <h3>Upcoming Reminders</h3>
              <p>Activities that need your attention</p>
            </div>
            <Clock3 size={20} />
          </div>

          {reminders.upcomingActivities?.length ? (
            reminders.upcomingActivities.map((item) => (
              <div className="reminder-item" key={item._id}>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.notes || "Follow-up reminder"}</p>
                </div>
                <span>{formatDate(item.dueDate)}</span>
              </div>
            ))
          ) : (
            <div className="empty-state">No upcoming reminders.</div>
          )}
        </section>
      </div>

      {reminders.overdueActivities?.length > 0 && (
        <section className="content-card overdue-card">
          <h3>Overdue Activities</h3>
          {reminders.overdueActivities.map((item) => (
            <div className="reminder-item" key={item._id}>
              <div>
                <strong>{item.title}</strong>
                <p>{item.notes || "Follow-up reminder"}</p>
              </div>
              <span className="overdue-label">
                Due {formatDate(item.dueDate)}
              </span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
