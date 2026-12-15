
import { useState } from "react";
import {
  useGetApplicationsQuery,
  useCreateApplicationMutation,
  useUpdateApplicationMutation,
  useDeleteApplicationMutation
} from "../features/api/apiSlice";
import { Plus, Search, Pencil, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";

const STATUSES = [
  "Wishlist",
  "Applied",
  "Assessment",
  "Interview",
  "Offer Received",
  "Rejected",
  "Withdrawn"
];

const EMPTY_FORM = {
  company: "",
  jobTitle: "",
  location: "",
  jobType: "Full-time",
  applicationDate: new Date().toISOString().slice(0, 10),
  jobUrl: "",
  status: "Applied",
  notes: ""
};

export default function Applications() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const params = {
    page,
    limit: 10,
    ...(search && { search }),
    ...(status && { status }),
    ...(startDate && { startDate }),
    ...(endDate && { endDate })
  };

  const { data, isLoading, isError } = useGetApplicationsQuery(params);

  const [createApplication, { isLoading: isCreating }] =
    useCreateApplicationMutation();

  const [updateApplication, { isLoading: isUpdating }] =
    useUpdateApplicationMutation();

  const [deleteApplication] = useDeleteApplicationMutation();

  const applications = data?.applications || [];
  const pagination = data?.pagination || {};

  const openCreateForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEditForm = (application) => {
    setEditingId(application._id);

    setForm({
      company: application.company || "",
      jobTitle: application.jobTitle || "",
      location: application.location || "",
      jobType: application.jobType || "Full-time",
      applicationDate: application.applicationDate
        ? new Date(application.applicationDate).toISOString().slice(0, 10)
        : "",
      jobUrl: application.jobUrl || "",
      status: application.status || "Applied",
      notes: application.notes || ""
    });

    setShowForm(true);
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await updateApplication({
          id: editingId,
          ...form
        }).unwrap();

        toast.success("Application updated successfully");
      } else {
        await createApplication(form).unwrap();
        toast.success("Application added successfully");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (error) {
      toast.error(error?.data?.message || "Unable to save application");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this application?")) {
      return;
    }

    try {
      await deleteApplication(id).unwrap();
      toast.success("Application deleted");
    } catch (error) {
      toast.error(error?.data?.message || "Unable to delete application");
    }
  };

  const handleFilterChange = (setter, value) => {
    setter(value);
    setPage(1);
  };

  if (isLoading) {
    return <div className="page-message">Loading applications...</div>;
  }

  if (isError) {
    return <div className="error-message">Unable to load applications.</div>;
  }

  return (
    <div className="page-container">
      <div className="page-intro page-intro-row">
        <div>
          <h2>Manage your applications</h2>
          <p>Keep track of every opportunity in your career journey.</p>
        </div>

        <button className="primary-button" onClick={openCreateForm}>
          <Plus size={18} /> Add Application
        </button>
      </div>

      <section className="content-card filters-card">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search company or job title..."
            value={search}
            onChange={(e) => handleFilterChange(setSearch, e.target.value)}
          />
        </div>

        <select
          value={status}
          onChange={(e) => handleFilterChange(setStatus, e.target.value)}
        >
          <option value="">All statuses</option>
          {STATUSES.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>

        <input
          type="date"
          aria-label="Start date"
          value={startDate}
          onChange={(e) => handleFilterChange(setStartDate, e.target.value)}
        />

        <input
          type="date"
          aria-label="End date"
          value={endDate}
          onChange={(e) => handleFilterChange(setEndDate, e.target.value)}
        />
      </section>

      {showForm && (
        <section className="content-card application-form-card">
          <div className="card-heading">
            <h3>{editingId ? "Edit Application" : "Add New Application"}</h3>
            <button
              className="icon-button"
              onClick={() => setShowForm(false)}
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form className="data-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field">
                <label>Company Name *</label>
                <input
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label>Job Title *</label>
                <input
                  name="jobTitle"
                  value={form.jobTitle}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label>Location</label>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="e.g. Kochi"
                />
              </div>

              <div className="form-field">
                <label>Job Type</label>
                <select name="jobType" value={form.jobType} onChange={handleChange}>
                  {["Full-time", "Part-time", "Internship", "Contract", "Remote", "Other"].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label>Application Date *</label>
                <input
                  type="date"
                  name="applicationDate"
                  value={form.applicationDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-field">
                <label>Status</label>
                <select name="status" value={form.status} onChange={handleChange}>
                  {STATUSES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div className="form-field full-width">
                <label>Job URL</label>
                <input
                  type="url"
                  name="jobUrl"
                  value={form.jobUrl}
                  onChange={handleChange}
                  placeholder="https://..."
                />
              </div>

              <div className="form-field full-width">
                <label>Notes</label>
                <textarea
                  name="notes"
                  rows="3"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Add any useful notes..."
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={isCreating || isUpdating}
              >
                {isCreating || isUpdating
                  ? "Saving..."
                  : editingId
                    ? "Update Application"
                    : "Save Application"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="content-card applications-card">
        <div className="card-heading">
          <div>
            <h3>All Applications</h3>
            <p>{pagination.total ?? applications.length} applications found</p>
          </div>
        </div>

        {applications.length === 0 ? (
          <div className="empty-state">
            <BriefcaseEmpty />
            <h3>No applications found</h3>
            <p>Add your first job application to get started.</p>
            <button className="primary-button" onClick={openCreateForm}>
              <Plus size={17} /> Add Application
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Company / Role</th>
                  <th>Location</th>
                  <th>Applied Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {applications.map((application) => (
                  <tr key={application._id}>
                    <td>
                      <strong>{application.company}</strong>
                      <span className="table-subtext">{application.jobTitle}</span>
                    </td>
                    <td>{application.location || "—"}</td>
                    <td>
                      {application.applicationDate
                        ? new Date(application.applicationDate).toLocaleDateString("en-IN")
                        : "—"}
                    </td>
                    <td>
                      <span className={`status-badge status-${application.status.toLowerCase().replaceAll(" ", "-")}`}>
                        {application.status}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="icon-button"
                          title="Edit"
                          onClick={() => openEditForm(application)}
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          className="icon-button delete-action"
                          title="Delete"
                          onClick={() => handleDelete(application._id)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="pagination">
            <button
              className="secondary-button"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </button>

            <span>Page {page} of {pagination.totalPages}</span>

            <button
              className="secondary-button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

function BriefcaseEmpty() {
  return <div className="empty-icon"><BriefcaseBusinessIcon /></div>;
}

function BriefcaseBusinessIcon() {
  return <span aria-hidden="true">💼</span>;
}
