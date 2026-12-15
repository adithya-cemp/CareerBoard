
import { useState } from "react";
import { Plus, Pencil, Trash2, X, Bell, Circle, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";

import {
  useGetActivitiesQuery,
  useCreateActivityMutation,
  useUpdateActivityMutation,
  useDeleteActivityMutation
} from "../features/api/apiSlice";

const EMPTY_FORM = {
  title: "",
  dueDate: "",
  notes: "",
  completed: false
};

export default function Activities() {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data, isLoading, isError } = useGetActivitiesQuery();

  const [createActivity, { isLoading: creating }] = useCreateActivityMutation();
  const [updateActivity, { isLoading: updating }] = useUpdateActivityMutation();
  const [deleteActivity] = useDeleteActivityMutation();

  const activities = Array.isArray(data)
    ? data
    : data?.activities || [];

  const openEdit = (activity) => {
    setEditingId(activity._id);

    setForm({
      title: activity.title || "",
      dueDate: activity.dueDate
        ? new Date(activity.dueDate).toISOString().slice(0, 16)
        : "",
      notes: activity.notes || "",
      completed: activity.completed || false
    });

    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await updateActivity({ id: editingId, ...form }).unwrap();
        toast.success("Reminder updated");
      } else {
        await createActivity(form).unwrap();
        toast.success("Reminder created");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (error) {
      toast.error(error?.data?.message || "Unable to save reminder");
    }
  };

  const handleToggle = async (activity) => {
    try {
      await updateActivity({
        id: activity._id,
        completed: !activity.completed
      }).unwrap();

      toast.success(
        activity.completed ? "Reminder reopened" : "Reminder completed"
      );
    } catch (error) {
      toast.error(error?.data?.message || "Unable to update reminder");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this reminder?")) return;

    try {
      await deleteActivity(id).unwrap();
      toast.success("Reminder deleted");
    } catch (error) {
      toast.error(error?.data?.message || "Unable to delete reminder");
    }
  };

  if (isLoading) return <div className="page-message">Loading reminders...</div>;
  if (isError) return <div className="error-message">Unable to load reminders.</div>;

  const pendingActivities = activities.filter((item) => !item.completed);
  const completedActivities = activities.filter((item) => item.completed);

  const isOverdue = (activity) =>
    !activity.completed && new Date(activity.dueDate) < new Date();

  const renderActivity = (activity) => (
    <div className="activity-item" key={activity._id}>
      <button
        className="task-toggle"
        onClick={() => handleToggle(activity)}
        aria-label="Toggle reminder completion"
      >
        {activity.completed
          ? <CheckCircle2 color="#10B981" />
          : <Circle size={19} />}
      </button>

      <div className="activity-content">
        <strong className={activity.completed ? "task-completed" : ""}>
          {activity.title}
        </strong>
        <p>{activity.notes || "No additional notes"}</p>
        <span className={isOverdue(activity) ? "overdue-label" : "activity-date"}>
          Due: {new Date(activity.dueDate).toLocaleString("en-IN")}
          {isOverdue(activity) && " · Overdue"}
        </span>
      </div>

      <div className="card-actions">
        <button className="icon-button" onClick={() => openEdit(activity)}>
          <Pencil size={16} />
        </button>
        <button className="icon-button delete-action" onClick={() => handleDelete(activity._id)}>
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="page-container">
      <div className="page-intro page-intro-row">
        <div>
          <h2>Stay on top of your tasks</h2>
          <p>Never miss an important follow-up or career-related activity.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setEditingId(null);
            setForm(EMPTY_FORM);
            setShowForm(true);
          }}
        >
          <Plus size={18} /> Add Reminder
        </button>
      </div>

      {showForm && (
        <section className="content-card">
          <div className="card-heading">
            <h3>{editingId ? "Edit Reminder" : "Create Reminder"}</h3>
            <button className="icon-button" onClick={() => setShowForm(false)}>
              <X size={20} />
            </button>
          </div>

          <form className="data-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field full-width">
                <label>Reminder Title *</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Follow up with HR"
                  required
                />
              </div>

              <div className="form-field">
                <label>Due Date *</label>
                <input
                  type="datetime-local"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  required
                />
              </div>

              <div className="form-field full-width">
                <label>Notes</label>
                <textarea
                  rows="3"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Additional details..."
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="secondary-button" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button className="primary-button" disabled={creating || updating}>
                {creating || updating ? "Saving..." : "Save Reminder"}
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="reminder-summary">
        <div className="content-card">
          <span>Pending</span>
          <h2>{pendingActivities.length}</h2>
        </div>
        <div className="content-card">
          <span>Completed</span>
          <h2>{completedActivities.length}</h2>
        </div>
        <div className="content-card">
          <span>Overdue</span>
          <h2>{pendingActivities.filter(isOverdue).length}</h2>
        </div>
      </div>

      <section className="content-card">
        <div className="card-heading">
          <h3>Pending Reminders</h3>
        </div>

        {pendingActivities.length === 0 ? (
          <div className="empty-state">You have no pending reminders.</div>
        ) : (
          <div className="activities-list">
            {pendingActivities.map(renderActivity)}
          </div>
        )}
      </section>

      <section className="content-card">
        <div className="card-heading">
          <h3>Completed Reminders</h3>
        </div>

        {completedActivities.length === 0 ? (
          <div className="empty-state">No completed reminders yet.</div>
        ) : (
          <div className="activities-list">
            {completedActivities.map(renderActivity)}
          </div>
        )}
      </section>
    </div>
  );
}
