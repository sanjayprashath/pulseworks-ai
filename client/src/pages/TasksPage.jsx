import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { taskApi } from '../services/api';
import CreateTaskModal from '../components/CreateTaskModal';

const STATUS_FILTERS = ['All', 'To do', 'Doing', 'Done'];

function statusBadgeClass(status) {
  if (status === 'Doing') return 'badge badge-status-doing';
  if (status === 'Done') return 'badge badge-status-done';
  return 'badge badge-status-todo';
}

function priorityBadgeClass(priority) {
  return `badge badge-priority-${(priority || 'medium').toLowerCase()}`;
}

export default function TasksPage() {
  const { searchQuery = '' } = useOutletContext() || {};
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState('All');
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [taskData, activityData] = await Promise.all([
        taskApi.list({ status: statusFilter, search: searchQuery }),
        taskApi.recentActivity(),
      ]);
      setTasks(taskData.tasks || []);
      setActivities(activityData.activities || []);
    } catch (err) {
      setError(err.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleCreated() {
    setShowCreateModal(false);
    loadData();
  }

  return (
    <div>
      <div className="page-header">
        <h1>Tasks</h1>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          + New Task
        </button>
      </div>

      <div className="filter-bar">
        <div className="filter-tabs" role="tablist" aria-label="Filter tasks by status">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={statusFilter === status}
              className={`filter-tab ${statusFilter === status ? 'active' : ''}`}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="dashboard-layout">
        <section aria-label="Task list">
          {loading ? (
            <div className="panel">Loading tasks...</div>
          ) : tasks.length === 0 ? (
            <div className="panel" style={{ textAlign: 'center', padding: 32 }}>
              <p style={{ margin: '0 0 12px', color: 'var(--text-muted)' }}>
                No tasks match the current filter.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowCreateModal(true)}
              >
                + New Task
              </button>
            </div>
          ) : (
            <div className="task-grid">
              {tasks.map((task) => (
                <article
                  key={task._id}
                  className="task-card"
                  onClick={() => navigate(`/tasks/${task._id}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/tasks/${task._id}`);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                >
                  <h2 className="task-card-title">{task.title}</h2>
                  <div className="badge-row">
                    <span className={statusBadgeClass(task.status)}>{task.status}</span>
                    <span className={priorityBadgeClass(task.priority)}>{task.priority}</span>
                  </div>
                  <div className="task-due">
                    Due:{' '}
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString()
                      : 'No due date'}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <aside className="panel" aria-label="Recent Activity">
          <h2 style={{ fontSize: '1.05rem', marginBottom: 14 }}>Recent Activity</h2>
          {activities.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: 0 }}>
              No recent activity yet.
            </p>
          ) : (
            <ul className="activity-list">
              {activities.map((act) => (
                <li key={act._id} className="activity-item">
                  <div>
                    <strong>{act.action}</strong>: {act.taskTitle}
                  </div>
                  {act.details && (
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {act.details}
                    </div>
                  )}
                  <span className="activity-time">
                    {new Date(act.createdAt).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>

      {showCreateModal && (
        <CreateTaskModal
          onClose={() => setShowCreateModal(false)}
          onCreated={handleCreated}
        />
      )}
    </div>
  );
}
