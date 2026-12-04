import { useEffect, useState } from 'react';
import { taskApi } from '../services/api';

export default function AnalyticsPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await taskApi.list();
        if (active) setTasks(data.tasks || []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load analytics.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div className="loading-state">Loading analytics...</div>;
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  const total = tasks.length;
  const byStatus = {
    'To do': tasks.filter((t) => t.status === 'To do').length,
    Doing: tasks.filter((t) => t.status === 'Doing').length,
    Done: tasks.filter((t) => t.status === 'Done').length,
  };
  const byPriority = {
    Low: tasks.filter((t) => t.priority === 'Low').length,
    Medium: tasks.filter((t) => t.priority === 'Medium').length,
    High: tasks.filter((t) => t.priority === 'High').length,
    Urgent: tasks.filter((t) => t.priority === 'Urgent').length,
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Analytics</h1>
      </div>

      <div className="task-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Total Tasks</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.25rem' }}>{total}</div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>In Progress (Doing)</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.25rem' }}>
            {byStatus.Doing}
          </div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Completed (Done)</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, marginTop: '0.25rem' }}>
            {byStatus.Done}
          </div>
        </div>
      </div>

      <div className="detail-grid">
        <div className="card">
          <h2 style={{ fontSize: '1.05rem', marginBottom: '1rem' }}>Tasks by Status</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {Object.entries(byStatus).map(([status, count]) => (
              <div
                key={status}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <span>{status}</span>
                <strong>{count}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.05rem', marginBottom: '1rem' }}>Tasks by Priority</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {Object.entries(byPriority).map(([priority, count]) => (
              <div
                key={priority}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <span>{priority}</span>
                <strong>{count}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
