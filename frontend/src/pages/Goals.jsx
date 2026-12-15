
import { useState } from "react";
import { Plus, Trash2, Pencil, X, CheckCircle2, Circle } from "lucide-react";
import toast from "react-hot-toast";

import {
  useGetGoalsQuery,
  useCreateGoalMutation,
  useUpdateGoalMutation,
  useDeleteGoalMutation,
  useAddGoalTaskMutation,
  useUpdateGoalTaskMutation,
  useDeleteGoalTaskMutation
} from "../features/api/apiSlice";

const EMPTY_GOAL = {
  title: "",
  description: "",
  targetDate: ""
};

export default function Goals() {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_GOAL);
  const [taskInputs, setTaskInputs] = useState({});

  const { data, isLoading, isError } = useGetGoalsQuery();

  const [createGoal] = useCreateGoalMutation();
  const [updateGoal] = useUpdateGoalMutation();
  const [deleteGoal] = useDeleteGoalMutation();
  const [addGoalTask] = useAddGoalTaskMutation();
  const [updateGoalTask] = useUpdateGoalTaskMutation();
  const [deleteGoalTask] = useDeleteGoalTaskMutation();

  const goals = Array.isArray(data)
    ? data
    : data?.goals || [];

  const openEdit = (goal) => {
    setEditingId(goal._id);
    setForm({
      title: goal.title || "",
      description: goal.description || "",
      targetDate: goal.targetDate
        ? new Date(goal.targetDate).toISOString().slice(0, 10)
        : ""
    });
    setShowForm(true);
  };

  const handleGoalSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await updateGoal({ id: editingId, ...form }).unwrap();
        toast.success("Goal updated");
      } else {
        await createGoal(form).unwrap();
        toast.success("Goal created");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_GOAL);
    } catch (error) {
      toast.error(error?.data?.message || "Unable to save goal");
    }
  };

  const handleDeleteGoal = async (id) => {
    if (!window.confirm("Delete this goal and its tasks?")) return;

    try {
      await deleteGoal(id).unwrap();
      toast.success("Goal deleted");
    } catch (error) {
      toast.error(error?.data?.message || "Unable to delete goal");
    }
  };

  const handleAddTask = async (goalId) => {
    const title = (taskInputs[goalId] || "").trim();

    if (!title) {
      toast.error("Enter a task name");
      return;
    }

    try {
      await addGoalTask({
        goalId,
        title
      }).unwrap();

      setTaskInputs((previous) => ({
        ...previous,
        [goalId]: ""
      }));

      toast.success("Task added");
    } catch (error) {
      toast.error(error?.data?.message || "Unable to add task");
    }
  };

  const handleToggleTask = async (goalId, task) => {
    try {
      await updateGoalTask({
        goalId,
        taskId: task._id,
        status: task.status === "Completed" ? "Pending" : "Completed"
      }).unwrap();
    } catch (error) {
      toast.error(error?.data?.message || "Unable to update task");
    }
  };

  const handleDeleteTask = async (goalId, taskId) => {
    try {
      await deleteGoalTask({ goalId, taskId }).unwrap();
      toast.success("Task deleted");
    } catch (error) {
      toast.error(error?.data?.message || "Unable to delete task");
    }
  };

  if (isLoading) return <div className="page-message">Loading goals...</div>;
  if (isError) return <div className="error-message">Unable to load goals.</div>;

  return (
    <div className="page-container">
      <div className="page-intro page-intro-row">
        <div>
          <h2>Build your career roadmap</h2>
          <p>Set goals, break them into tasks and monitor your progress.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setEditingId(null);
            setForm(EMPTY_GOAL);
            setShowForm(true);
          }}
        >
          <Plus size={18} /> Add Goal
        </button>
      </div>

      {showForm && (
        <section className="content-card">
          <div className="card-heading">
            <h3>{editingId ? "Edit Goal" : "Create Career Goal"}</h3>
            <button className="icon-button" onClick={() => setShowForm(false)}>
              <X size={20} />
            </button>
          </div>

          <form className="data-form" onSubmit={handleGoalSubmit}>
            <div className="form-grid">
              <div className="form-field full-width">
                <label>Goal Title *</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Become a Full Stack Developer"
                  required
                />
              </div>

              <div className="form-field full-width">
                <label>Description</label>
                <textarea
                  rows="3"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe what you want to achieve..."
                />
              </div>

              <div className="form-field">
                <label>Target Date</label>
                <input
                  type="date"
                  value={form.targetDate}
                  onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="secondary-button" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button className="primary-button">Save Goal</button>
            </div>
          </form>
        </section>
      )}

      {goals.length === 0 ? (
        <div className="content-card empty-state">
          <h3>No career goals yet</h3>
          <p>Create your first goal and start building your roadmap.</p>
        </div>
      ) : (
        <div className="goals-list">
          {goals.map((goal) => {
            const tasks = goal.tasks || [];
            const completed = tasks.filter((task) => task.status === "Completed").length;
            const progress = goal.completionPercentage ??
              (tasks.length ? Math.round((completed / tasks.length) * 100) : 0);

            return (
              <article className="content-card goal-card" key={goal._id}>
                <div className="goal-card-heading">
                  <div>
                    <h3>{goal.title}</h3>
                    <p>{goal.description || "No description added."}</p>
                    {goal.targetDate && (
                      <span className="goal-date">
                        Target: {new Date(goal.targetDate).toLocaleDateString("en-IN")}
                      </span>
                    )}
                  </div>

                  <div className="card-actions">
                    <button className="icon-button" onClick={() => openEdit(goal)}>
                      <Pencil size={17} />
                    </button>
                    <button className="icon-button delete-action" onClick={() => handleDeleteGoal(goal._id)}>
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <div className="progress-heading">
                  <strong>Progress</strong>
                  <span>{progress}%</span>
                </div>

                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>

                <p className="task-count">
                  {completed} of {tasks.length} tasks completed
                </p>

                <div className="goal-tasks">
                  {tasks.map((task) => (
                    <div className="goal-task" key={task._id}>
                      <button
                        className="task-toggle"
                        onClick={() => handleToggleTask(goal._id, task)}
                        aria-label="Toggle task completion"
                      >
                        {task.status === "Completed"
                          ? <CheckCircle2 color="#10B981" />
                          : <Circle />}
                      </button>

                      <span className={task.status === "Completed" ? "task-completed" : ""}>
                        {task.title}
                      </span>

                      <button
                        className="icon-button delete-action"
                        onClick={() => handleDeleteTask(goal._id, task._id)}
                        aria-label="Delete task"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="add-task-row">
                  <input
                    placeholder="Add a task to this goal..."
                    value={taskInputs[goal._id] || ""}
                    onChange={(e) => setTaskInputs({
                      ...taskInputs,
                      [goal._id]: e.target.value
                    })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddTask(goal._id);
                      }
                    }}
                  />
                  <button className="primary-button" onClick={() => handleAddTask(goal._id)}>
                    <Plus size={17} /> Add Task
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
