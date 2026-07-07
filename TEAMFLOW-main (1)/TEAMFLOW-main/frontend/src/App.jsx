import { useEffect, useMemo, useState } from 'react';
import { fetchJson } from './api.js';

const emptyTaskForm = {
  title: '',
  description: '',
  assigneeId: '',
  projectIds: ''
};

const emptyProjectForm = {
  name: ''
};

const decisionHighlights = [
  'Modular monolith for simpler deployment',
  'MongoDB references for task linkage',
  'Event-driven notifications',
  'Strict server-side workflow validation'
];

const statusOptions = ['Draft', 'In Progress', 'In Review', 'Done'];

const accentCards = [
  { label: 'Architecture', value: 'Modular monolith', note: 'Clean domain boundaries with one deployable app.' },
  { label: 'Database', value: 'MongoDB + Mongoose', note: 'Explicit references for tasks, dependencies, and cross-project links.' },
  { label: 'Workflow', value: 'Server enforced', note: 'Transitions, dependency checks, and cycle prevention happen on the API.' },
  { label: 'Notifications', value: 'Event driven', note: 'Task and incident changes emit internal events without blocking.' }
];

export default function App() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [taskForm, setTaskForm] = useState(emptyTaskForm);
  const [projectForm, setProjectForm] = useState(emptyProjectForm);
  const [savingTask, setSavingTask] = useState(false);
  const [savingProject, setSavingProject] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [statusTarget, setStatusTarget] = useState('In Progress');
  const [dependencyTarget, setDependencyTarget] = useState('');
  const [toast, setToast] = useState(null);

  const tasks = overview?.recentTasks || [];
  const selectedTask = tasks.find((task) => task._id === selectedTaskId) || tasks[0] || null;
  const availableDependencyTasks = tasks.filter((task) => !selectedTask || task._id !== selectedTask._id);

  useEffect(() => {
    if (!toast) return undefined;

    const timeout = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timeout);
  }, [toast]);

  function showToast(type, message) {
    setToast({ type, message });
  }

  async function loadOverview() {
    setLoading(true);
    setError('');
    setToast(null);

    try {
      const data = await fetchJson('/dashboard/overview');
      setOverview(data);
      if (!selectedTaskId && data.recentTasks?.length) {
        setSelectedTaskId(data.recentTasks[0]._id);
      }
    } catch (fetchError) {
      setError(fetchError.message || 'Unable to load dashboard data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOverview();
  }, []);

  async function handleTaskSubmit(event) {
    event.preventDefault();
    setSavingTask(true);

    try {
      await fetchJson('/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: taskForm.title,
          description: taskForm.description,
          assigneeId: taskForm.assigneeId || null,
          projectIds: taskForm.projectIds
            .split(',')
            .map((value) => value.trim())
            .filter(Boolean)
        })
      });

      setTaskForm(emptyTaskForm);
      showToast('success', 'Task created successfully.');
      await loadOverview();
    } catch (submitError) {
      setError(submitError.message || 'Unable to create task');
      showToast('error', 'Task creation failed.');
    } finally {
      setSavingTask(false);
    }
  }

  async function handleProjectSubmit(event) {
    event.preventDefault();
    setSavingProject(true);

    try {
      const ownerId = overview?.users?.[0]?._id;
      await fetchJson('/projects', {
        method: 'POST',
        body: JSON.stringify({
          name: projectForm.name,
          ownerId
        })
      });

      setProjectForm(emptyProjectForm);
      showToast('success', 'Project created successfully.');
      await loadOverview();
    } catch (submitError) {
      setError(submitError.message || 'Unable to create project');
      showToast('error', 'Project creation failed.');
    } finally {
      setSavingProject(false);
    }
  }

  async function updateSelectedTaskStatus() {
    if (!selectedTask) return;

    try {
      await fetchJson(`/tasks/${selectedTask._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: statusTarget,
          actorUserId: overview?.users?.[0]?._id || null
        })
      });

      showToast('success', `Moved ${selectedTask.title} to ${statusTarget}.`);
      await loadOverview();
    } catch (statusError) {
      setError(statusError.message || 'Unable to update task status');
      showToast('error', 'Unable to update task status.');
    }
  }

  async function linkDependency() {
    if (!selectedTask || !dependencyTarget) return;

    try {
      await fetchJson(`/tasks/${selectedTask._id}/dependencies`, {
        method: 'POST',
        body: JSON.stringify({ dependencyId: dependencyTarget })
      });

      showToast('success', `Linked dependency to ${selectedTask.title}.`);
      setDependencyTarget('');
      await loadOverview();
    } catch (dependencyError) {
      setError(dependencyError.message || 'Unable to add dependency');
      showToast('error', 'Unable to add dependency.');
    }
  }

  const metrics = useMemo(() => {
    if (!overview) {
      return [];
    }

    return [
      { label: 'Users', value: overview.summary.users, tone: 'blue' },
      { label: 'Projects', value: overview.summary.projects, tone: 'amber' },
      { label: 'Tasks', value: overview.summary.tasks, tone: 'teal' },
      { label: 'Unread Alerts', value: overview.summary.unreadNotifications, tone: 'rose' }
    ];
  }, [overview]);

  const workflowSteps = overview?.workflow || ['Draft', 'In Progress', 'In Review', 'Done'];
  const showSkeleton = loading && !overview;

  return (
    <main className="shell">
      <div className="ambient ambient-left" aria-hidden="true" />
      <div className="ambient ambient-right" aria-hidden="true" />

      <aside className="side-rail">
        <div className="brand-lockup">
          <div className="brand-mark">TF</div>
          <div>
            <strong>TeamFlow</strong>
            <span>Internship-ready workflow dashboard</span>
          </div>
        </div>

        <nav className="rail-nav" aria-label="Section navigation">
          <a href="#overview">Overview</a>
          <a href="#actions">Actions</a>
          <a href="#operations">Operations</a>
          <a href="#tasks">Tasks</a>
          <a href="#decisions">Decisions</a>
        </nav>

        <div className="rail-card">
          <span>Demo loop</span>
          <strong>1. Refresh 2. Create 3. Reassign 4. Link dependency</strong>
          <p>Use the task control panel to show the rules you built into the backend.</p>
        </div>
      </aside>

      <section className="hero" id="overview">
        <div className="hero-copy">
          <div className="eyebrow-row">
            <p className="eyebrow">TeamFlow / Internship Demo</p>
            <span className="pill">Live data</span>
          </div>
          <h1>Command-center workflow management for complex team execution.</h1>
          <p className="lede">
            TeamFlow demonstrates dependency-safe task management, cross-project tracking,
            incident visibility, and event-driven notifications in one polished modular monolith.
          </p>
          <div className="hero-actions">
            <a href="http://localhost:4000/health" target="_blank" rel="noreferrer" className="primary-action">
              API health check
            </a>
            <a href="#decisions" className="secondary-action">
              View design decisions
            </a>
            <button type="button" className="ghost-action" onClick={loadOverview} disabled={loading}>
              Refresh dashboard
            </button>
          </div>
          <div className="hero-highlights">
            {showSkeleton
              ? accentCards.map((card) => (
                <article className="highlight-card skeleton-card" key={card.label}>
                  <span>&nbsp;</span>
                  <strong>&nbsp;</strong>
                  <p>&nbsp;</p>
                </article>
              ))
              : accentCards.map((card) => (
              <article className="highlight-card" key={card.label}>
                <span>{card.label}</span>
                <strong>{card.value}</strong>
                <p>{card.note}</p>
              </article>
              ))}
          </div>
          {error ? <p className="status-banner error">{error}</p> : null}
          {loading ? <p className="status-banner">Loading live dashboard data...</p> : null}
        </div>
        <div className="hero-panel">
          <div className="panel-header">
            <span>Workflow State Machine</span>
            <span className="badge">server enforced</span>
          </div>
          <div className="workflow-track" aria-label="Task workflow">
            {workflowSteps.map((step, index) => (
              <div key={step} className={`workflow-step phase-${index}`}>
                <span className="step-index">0{index + 1}</span>
                <strong>{step}</strong>
                <span className="step-glow" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="metrics-grid" aria-label="Summary metrics">
        {showSkeleton
          ? accentCards.map((metric) => (
            <article className="metric-card skeleton-card" key={metric.label}>
              <span>&nbsp;</span>
              <strong>&nbsp;</strong>
            </article>
          ))
          : metrics.map((metric) => (
          <article className={`metric-card tone-${metric.tone}`} key={metric.label}>
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
          </article>
          ))}
      </section>

      <section className="content-grid one-third" id="actions">
        <article className="glass-card">
          <div className="card-heading">
            <h2>Quick create</h2>
            <span>Fast data entry</span>
          </div>
          <form className="stack-form" onSubmit={handleProjectSubmit}>
            <label>
              Project name
              <input
                value={projectForm.name}
                onChange={(event) => setProjectForm({ name: event.target.value })}
                placeholder="Launch Readiness"
              />
            </label>
            <button className="form-action" type="submit" disabled={savingProject}>
              {savingProject ? 'Saving...' : 'Create project'}
            </button>
          </form>

          <div className="divider" />

          <form className="stack-form" onSubmit={handleTaskSubmit}>
            <label>
              Task title
              <input
                value={taskForm.title}
                onChange={(event) => setTaskForm({ ...taskForm, title: event.target.value })}
                placeholder="Triage deployment checklist"
              />
            </label>
            <label>
              Description
              <textarea
                value={taskForm.description}
                onChange={(event) => setTaskForm({ ...taskForm, description: event.target.value })}
                placeholder="Summarize what this task needs to unblock the release."
                rows={4}
              />
            </label>
            <label>
              Assignee
              <select
                value={taskForm.assigneeId}
                onChange={(event) => setTaskForm({ ...taskForm, assigneeId: event.target.value })}
              >
                <option value="">Unassigned</option>
                {overview?.users?.map((user) => (
                  <option key={user._id} value={user._id}>
                    {user.name} · {user.role}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Project IDs
              <input
                value={taskForm.projectIds}
                onChange={(event) => setTaskForm({ ...taskForm, projectIds: event.target.value })}
                placeholder="Comma-separated project IDs"
              />
            </label>
            <button className="form-action" type="submit" disabled={savingTask}>
              {savingTask ? 'Saving...' : 'Create task'}
            </button>
          </form>
        </article>

        <article className="glass-card" id="operations">
          <div className="card-heading">
            <h2>Team and operations</h2>
            <span>Live support surface</span>
          </div>
          <div className="mini-list">
            {showSkeleton
              ? [1, 2, 3].map((item) => (
                <div className="mini-row skeleton-card" key={item}>
                  <div>
                    <strong>&nbsp;</strong>
                    <span>&nbsp;</span>
                  </div>
                  <span className="badge neutral">&nbsp;</span>
                </div>
              ))
              : overview?.users?.map((user) => (
              <div className="mini-row" key={user._id}>
                <div>
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                </div>
                <span className="badge neutral">{user.role}</span>
              </div>
              ))}
          </div>
          <div className="mini-list muted-top">
            {showSkeleton
              ? [1].map((item) => (
                <div className="mini-row skeleton-card" key={item}>
                  <div>
                    <strong>&nbsp;</strong>
                    <span>&nbsp;</span>
                  </div>
                  <span className="badge neutral">&nbsp;</span>
                </div>
              ))
              : overview?.incidents?.map((incident) => (
                <div className="mini-row" key={incident._id}>
                  <div>
                    <strong>{incident.severity}</strong>
                    <span>{incident.linkedTaskId?.title || 'Unlinked incident'}</span>
                  </div>
                  <span className="badge neutral">{incident.status}</span>
                </div>
              ))}
          </div>
        </article>
      </section>

      <section className="content-grid dashboard-grid" id="tasks">
        <article className="glass-card">
          <div className="card-heading">
            <h2>Recent projects</h2>
            <span>Portfolio view</span>
          </div>
          <div className="table-list">
            {showSkeleton
              ? [1, 2, 3].map((item) => (
                <div className="table-row skeleton-card" key={item}>
                  <div>
                    <strong>&nbsp;</strong>
                    <span>&nbsp;</span>
                  </div>
                  <span className="badge neutral">&nbsp;</span>
                </div>
              ))
              : overview?.recentProjects?.map((project) => (
                <div className="table-row" key={project._id}>
                  <div>
                    <strong>{project.name}</strong>
                    <span>{project.ownerId?.name || 'Unknown owner'}</span>
                  </div>
                  <span className="badge neutral">{project.status}</span>
                </div>
              ))}
          </div>
        </article>

        <article className="glass-card">
          <div className="card-heading">
            <h2>Recent tasks</h2>
            <span>Operational queue</span>
          </div>
          <div className="table-list">
            {showSkeleton
              ? [1, 2, 3, 4].map((item) => (
                <button type="button" className="table-row skeleton-card" key={item}>
                  <div>
                    <strong>&nbsp;</strong>
                    <span>&nbsp;</span>
                  </div>
                  <span className="badge neutral">&nbsp;</span>
                </button>
              ))
              : overview?.recentTasks?.map((task) => (
                <button
                  type="button"
                  className={`table-row task-row ${selectedTask?._id === task._id ? 'selected' : ''}`}
                  key={task._id}
                  onClick={() => setSelectedTaskId(task._id)}
                >
                  <div>
                    <strong>{task.title}</strong>
                    <span>{task.assigneeId?.name || 'Unassigned'} · {task.projectIds?.length || 0} projects</span>
                  </div>
                  <span className={`badge status-${task.status.toLowerCase().replace(/\s+/g, '-')}`}>
                    {task.status}
                  </span>
                </button>
              ))}
          </div>
        </article>
      </section>

      {selectedTask ? (
        <section className="content-grid task-focus">
          <article className="glass-card focus-card">
            <div className="card-heading">
              <h2>Task control panel</h2>
              <span>Selected task</span>
            </div>
            <div className="focus-title">
              <h3>{selectedTask.title}</h3>
              <span className={`badge status-${selectedTask.status.toLowerCase().replace(/\s+/g, '-')}`}>
                {selectedTask.status}
              </span>
            </div>
            <p className="focus-description">{selectedTask.description || 'No description provided.'}</p>
            <div className="focus-meta">
              <div>
                <span>Assignee</span>
                <strong>{selectedTask.assigneeId?.name || 'Unassigned'}</strong>
              </div>
              <div>
                <span>Projects</span>
                <strong>{selectedTask.projectIds?.length || 0}</strong>
              </div>
              <div>
                <span>Dependencies</span>
                <strong>{selectedTask.dependencyIds?.length || 0}</strong>
              </div>
            </div>

            <div className="workflow-actions">
              <label>
                Move to
                <select value={statusTarget} onChange={(event) => setStatusTarget(event.target.value)}>
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" className="form-action" onClick={updateSelectedTaskStatus}>
                Update status
              </button>
            </div>

            <div className="workflow-actions dependency-actions">
              <label>
                Add dependency
                <select value={dependencyTarget} onChange={(event) => setDependencyTarget(event.target.value)}>
                  <option value="">Choose a blocking task</option>
                  {availableDependencyTasks.map((task) => (
                    <option key={task._id} value={task._id}>
                      {task.title} · {task.status}
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" className="secondary-button" onClick={linkDependency} disabled={!dependencyTarget}>
                Link dependency
              </button>
            </div>

            <div className="dependency-cloud">
              <span>Current dependencies</span>
              <div className="tag-list">
                {selectedTask.dependencyIds?.length ? (
                  selectedTask.dependencyIds.map((dependency) => (
                    <span className="pill subtle" key={dependency._id || dependency}>
                      {dependency.title || dependency}
                    </span>
                  ))
                ) : (
                  <span className="pill subtle">No blocking tasks</span>
                )}
              </div>
            </div>
          </article>

          <article className="glass-card focus-card timeline-card">
            <div className="card-heading">
              <h2>Execution timeline</h2>
              <span>What the internship reviewer sees</span>
            </div>
            <div className="timeline">
              <div className="timeline-item">
                <span>1</span>
                <div>
                  <strong>Task creation</strong>
                  <p>Users can create projects and tasks from the dashboard without leaving the page.</p>
                </div>
              </div>
              <div className="timeline-item">
                <span>2</span>
                <div>
                  <strong>Workflow enforcement</strong>
                  <p>Status updates go through the backend rules, which prevent invalid transitions and blocked progress.</p>
                </div>
              </div>
              <div className="timeline-item">
                <span>3</span>
                <div>
                  <strong>Dependency safety</strong>
                  <p>Dependencies are linked through the API and rejected if they would create a circular graph.</p>
                </div>
              </div>
              <div className="timeline-item">
                <span>4</span>
                <div>
                  <strong>Notifications</strong>
                  <p>Task and incident changes emit internal events so the notification layer stays non-blocking.</p>
                </div>
              </div>
            </div>
          </article>
        </section>
      ) : null}

      <section className="content-grid">
        <article className="glass-card">
          <div className="card-heading">
            <h2>Modeling choices</h2>
            <span>Assignment rationale</span>
          </div>
          <ul>
            <li>Tasks can belong to multiple projects through explicit project references.</li>
            <li>Dependencies are self-referencing, enabling graph traversal and cycle prevention.</li>
            <li>Incidents can be linked to tasks to support investigation and escalation flows.</li>
          </ul>
        </article>

        <article className="glass-card" id="decisions">
          <div className="card-heading">
            <h2>Decision log highlights</h2>
            <span>Why the project is built this way</span>
          </div>
          <ul>
            {decisionHighlights.map((decision) => (
              <li key={decision}>{decision}</li>
            ))}
          </ul>
        </article>
      </section>

      {toast ? (
        <div className={`toast toast-${toast.type}`} role="status" aria-live="polite">
          <strong>{toast.type === 'success' ? 'Success' : 'Error'}</strong>
          <span>{toast.message}</span>
        </div>
      ) : null}
    </main>
  );
}
