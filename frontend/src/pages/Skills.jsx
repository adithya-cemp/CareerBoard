
import { useState } from "react";
import { Plus, Pencil, Trash2, X, Brain } from "lucide-react";
import toast from "react-hot-toast";

import {
  useGetSkillsQuery,
  useCreateSkillMutation,
  useUpdateSkillMutation,
  useDeleteSkillMutation
} from "../features/api/apiSlice";

const EMPTY_FORM = {
  name: "",
  category: "Technical",
  proficiency: "Beginner",
  targetLevel: "Advanced",
  notes: ""
};

export default function Skills() {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data, isLoading, isError } = useGetSkillsQuery();

  const [createSkill, { isLoading: creating }] = useCreateSkillMutation();
  const [updateSkill, { isLoading: updating }] = useUpdateSkillMutation();
  const [deleteSkill] = useDeleteSkillMutation();

  const skills = Array.isArray(data)
    ? data
    : data?.skills || [];

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (skill) => {
    setEditingId(skill._id);
    setForm({
      name: skill.name || "",
      category: skill.category || "Technical",
      proficiency: skill.proficiency || "Beginner",
      targetLevel: skill.targetLevel || "Advanced",
      notes: skill.notes || ""
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await updateSkill({ id: editingId, ...form }).unwrap();
        toast.success("Skill updated");
      } else {
        await createSkill(form).unwrap();
        toast.success("Skill added");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (error) {
      toast.error(error?.data?.message || "Unable to save skill");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this skill?")) return;

    try {
      await deleteSkill(id).unwrap();
      toast.success("Skill deleted");
    } catch (error) {
      toast.error(error?.data?.message || "Unable to delete skill");
    }
  };

  if (isLoading) return <div className="page-message">Loading skills...</div>;
  if (isError) return <div className="error-message">Unable to load skills.</div>;

  return (
    <div className="page-container">
      <div className="page-intro page-intro-row">
        <div>
          <h2>Track your skills</h2>
          <p>Monitor your current abilities and identify areas for improvement.</p>
        </div>

        <button className="primary-button" onClick={openCreate}>
          <Plus size={18} /> Add Skill
        </button>
      </div>

      {showForm && (
        <section className="content-card">
          <div className="card-heading">
            <h3>{editingId ? "Edit Skill" : "Add New Skill"}</h3>
            <button className="icon-button" onClick={() => setShowForm(false)}>
              <X size={20} />
            </button>
          </div>

          <form className="data-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field">
                <label>Skill Name *</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. React.js"
                  required
                />
              </div>

              <div className="form-field">
                <label>Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option>Technical</option>
                  <option>Soft</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="form-field">
                <label>Current Proficiency</label>
                <select
                  value={form.proficiency}
                  onChange={(e) => setForm({ ...form, proficiency: e.target.value })}
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>

              <div className="form-field">
                <label>Target Proficiency</label>
                <select
                  value={form.targetLevel}
                  onChange={(e) => setForm({ ...form, targetLevel: e.target.value })}
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>

              <div className="form-field full-width">
                <label>Notes</label>
                <textarea
                  rows="3"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="What would you like to improve?"
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="secondary-button" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button className="primary-button" disabled={creating || updating}>
                {creating || updating ? "Saving..." : "Save Skill"}
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="section-heading">
        <h3>My Skills</h3>
        <span>{skills.length} skills tracked</span>
      </div>

      {skills.length === 0 ? (
        <div className="content-card empty-state">
          <Brain size={35} />
          <h3>No skills added yet</h3>
          <p>Start tracking the skills you want to develop.</p>
          <button className="primary-button" onClick={openCreate}>
            <Plus size={17} /> Add Your First Skill
          </button>
        </div>
      ) : (
        <div className="skills-grid">
          {skills.map((skill) => (
            <article className="content-card skill-card" key={skill._id}>
              <div className="skill-card-top">
                <div className="skill-icon"><Brain size={21} /></div>
                <span className="category-badge">{skill.category}</span>
              </div>

              <h3>{skill.name}</h3>

              <div className="skill-level">
                <span>Current level</span>
                <strong>{skill.proficiency}</strong>
              </div>

              <div className="skill-level">
                <span>Target level</span>
                <strong>{skill.targetLevel}</strong>
              </div>

              {skill.notes && <p className="skill-notes">{skill.notes}</p>}

              <div className="card-actions">
                <button type="button" className="secondary-button" onClick={() => {
                        console.log("Edit clicked:", skill);
                        openEdit(skill);
                    }}
                >
                <Pencil size={15} /> Edit
</button>
                <button className="secondary-button delete-action" onClick={() => handleDelete(skill._id)}>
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
