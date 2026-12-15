
import { useState } from "react";
import { Plus, Pencil, Trash2, CalendarDays, X, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";

import {
  useGetInterviewsQuery,
  useCreateInterviewMutation,
  useUpdateInterviewMutation,
  useDeleteInterviewMutation
} from "../features/api/apiSlice";

const EMPTY_FORM = {
  company: "",
  jobTitle: "",
  interviewDate: "",
  interviewType: "Technical",
  location: "",
  meetingLink: "",
  notes: "",
  outcome: "Pending"
};

export default function Interviews() {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data, isLoading, isError } = useGetInterviewsQuery();

  const [createInterview, { isLoading: creating }] = useCreateInterviewMutation();
  const [updateInterview, { isLoading: updating }] = useUpdateInterviewMutation();
  const [deleteInterview] = useDeleteInterviewMutation();

  const interviews = Array.isArray(data)
    ? data
    : data?.interviews || [];

  const openEdit = (item) => {
    setEditingId(item._id);

    setForm({
      company: item.company || "",
      jobTitle: item.jobTitle || "",
      interviewDate: item.interviewDate
        ? new Date(item.interviewDate).toISOString().slice(0, 16)
        : "",
      interviewType: item.interviewType || "Technical",
      location: item.location || "",
      meetingLink: item.meetingLink || "",
      notes: item.notes || "",
      outcome: item.outcome || "Pending"
    });

    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await updateInterview({ id: editingId, ...form }).unwrap();
        toast.success("Interview updated");
      } else {
        await createInterview(form).unwrap();
        toast.success("Interview scheduled");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (error) {
      toast.error(error?.data?.message || "Unable to save interview");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this interview?")) return;

    try {
      await deleteInterview(id).unwrap();
      toast.success("Interview deleted");
    } catch (error) {
      toast.error(error?.data?.message || "Unable to delete interview");
    }
  };

  if (isLoading) return <div className="page-message">Loading interviews...</div>;
  if (isError) return <div className="error-message">Unable to load interviews.</div>;

  return (
    <div className="page-container">
      <div className="page-intro page-intro-row">
        <div>
          <h2>Prepare for your next opportunity</h2>
          <p>Organize your interview schedule and track outcomes.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setEditingId(null);
            setForm(EMPTY_FORM);
            setShowForm(true);
          }}
        >
          <Plus size={18} /> Schedule Interview
        </button>
      </div>

      {showForm && (
        <section className="content-card">
          <div className="card-heading">
            <h3>{editingId ? "Edit Interview" : "Schedule an Interview"}</h3>
            <button className="icon-button" onClick={() => setShowForm(false)}>
              <X size={20} />
            </button>
          </div>

          <form className="data-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field">
                <label>Company *</label>
                <input
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  required
                />
              </div>

              <div className="form-field">
                <label>Job Title *</label>
                <input
                  value={form.jobTitle}
                  onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
                  required
                />
              </div>

              <div className="form-field">
                <label>Interview Date & Time *</label>
                <input
                  type="datetime-local"
                  value={form.interviewDate}
                  onChange={(e) => setForm({ ...form, interviewDate: e.target.value })}
                  required
                />
              </div>

              <div className="form-field">
                <label>Interview Type</label>
                <select
                  value={form.interviewType}
                  onChange={(e) => setForm({ ...form, interviewType: e.target.value })}
                >
                  {["Technical", "HR", "Behavioral", "Online Test", "Other"].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label>Location</label>
                <input
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label>Meeting Link</label>
                <input
                  type="url"
                  value={form.meetingLink}
                  onChange={(e) => setForm({ ...form, meetingLink: e.target.value })}
                  placeholder="https://..."
                />
              </div>

              <div className="form-field">
                <label>Outcome</label>
                <select
                  value={form.outcome}
                  onChange={(e) => setForm({ ...form, outcome: e.target.value })}
                >
                  {["Pending", "Passed", "Failed", "Rescheduled"].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div className="form-field full-width">
                <label>Notes</label>
                <textarea
                  rows="3"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="secondary-button" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button className="primary-button" disabled={creating || updating}>
                {creating || updating ? "Saving..." : "Save Interview"}
              </button>
            </div>
          </form>
        </section>
      )}

      {interviews.length === 0 ? (
        <div className="content-card empty-state">
          <CalendarDays size={35} />
          <h3>No interviews scheduled</h3>
          <p>Your scheduled interviews will appear here.</p>
        </div>
      ) : (
        <div className="interviews-grid">
          {interviews.map((item) => (
            <article className="content-card interview-card" key={item._id}>
              <div className="interview-card-top">
                <div className="skill-icon"><CalendarDays size={21} /></div>
                <span className={`status-badge status-${item.outcome.toLowerCase()}`}>
                  {item.outcome}
                </span>
              </div>

              <h3>{item.company}</h3>
              <p className="interview-role">{item.jobTitle}</p>

              <div className="interview-details">
                <p><CalendarDays size={16} /> {new Date(item.interviewDate).toLocaleString("en-IN")}</p>
                <p>{item.interviewType}</p>
                {item.location && <p>{item.location}</p>}
              </div>

              {item.meetingLink && (
                <a
                  className="meeting-link"
                  href={item.meetingLink}
                  target="_blank"
                  rel="noreferrer"
                >
                  Join Meeting <ExternalLink size={15} />
                </a>
              )}

              {item.notes && <p className="skill-notes">{item.notes}</p>}

              <div className="card-actions">
                <button className="secondary-button" onClick={() => openEdit(item)}>
                  <Pencil size={15} /> Edit
                </button>
                <button className="secondary-button delete-action" onClick={() => handleDelete(item._id)}>
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
