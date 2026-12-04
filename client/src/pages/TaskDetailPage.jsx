import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { taskApi } from '../services/api';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg']);

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  // Editable fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('To do');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');
  const [titleError, setTitleError] = useState('');
  const [saving, setSaving] = useState(false);

  // Attachments
  const [dragOver, setDragOver] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);

  // Demo AI panels
  const [summaryText, setSummaryText] = useState('');
  const [question, setQuestion] = useState('');
  const [qaAnswer, setQaAnswer] = useState('');

  const loadTask = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await taskApi.get(id);
      const t = data.task;
      setTask(t);
      setTitle(t.title || '');
      setDescription(t.description || '');
      setStatus(t.status || 'To do');
      setPriority(t.priority || 'Medium');
      setDueDate(t.dueDate ? new Date(t.dueDate).toISOString().slice(0, 10) : '');
    } catch (err) {
      setError(err.message || 'Failed to load task');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  async function handleSave(e) {
    e.preventDefault();
    setSaveMessage('');
    setError('');

    const trimmed = title.trim();
    if (trimmed.length < 3 || trimmed.length > 120) {
      setTitleError('Title must be 3-120 characters');
      return;
    }
    setTitleError('');
    setSaving(true);

    try {
      const data = await taskApi.update(id, {
        title: trimmed,
        description,
        status,
        priority,
        dueDate: dueDate || null,
      });
      setTask(data.task);
      setSaveMessage('Task updated successfully.');
    } catch (err) {
      setError(err.message || 'Failed to update task');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteTask() {
    if (!window.confirm('Delete this task?')) return;
    try {
      await taskApi.remove(id);
      navigate('/tasks');
    } catch (err) {
      setError(err.message || 'Failed to delete task');
    }
  }

  function validateFile(file) {
    const ext = file.name.toLowerCase();
    const validExt = ext.endsWith('.png') || ext.endsWith('.jpg') || ext.endsWith('.jpeg');
    if (!ALLOWED_TYPES.has(file.type) || !validExt) {
      return 'Only PNG and JPG files are allowed.';
    }
    if (file.size > MAX_FILE_SIZE) {
      return 'File size must be 5 MB or less.';
    }
    return null;
  }

  async function handleFileUpload(file) {
    if (!file) return;
    setUploadError('');
    const validationErr = validateFile(file);
    if (validationErr) {
      setUploadError(validationErr);
      return;
    }

    setUploading(true);
    try {
      const data = await taskApi.uploadAttachment(id, file);
      setTask(data.task);
    } catch (err) {
      setUploadError(err.message || 'Failed to upload file');
    } finally {
      setUploading(false);
    }
  }

  async function handleRemoveAttachment(attachmentId) {
    setUploadError('');
    try {
      const data = await taskApi.deleteAttachment(id, attachmentId);
      setTask(data.task);
    } catch (err) {
      setUploadError(err.message || 'Failed to remove attachment');
    }
  }

  function handleGenerateSummary() {
    const attachmentCount = task?.attachments?.length || 0;
    setSummaryText(
      `Demo simulation (no AI or document-reading service is configured; attachment contents are not analyzed): Task "${title}" is currently "${status}" with "${priority}" priority and ${attachmentCount} attached image(s).`
    );
  }

  function handleAskDocuments(e) {
    e.preventDefault();
    if (!question.trim()) return;
    setQaAnswer(
      `Demo simulation: No AI or document-reading service is configured, so your question ("${question.trim()}") cannot be answered from attachment contents.`
    );
  }

  if (loading) return <div className="panel">Loading task...</div>;
  if (error && !task) {
    return (
      <div className="panel">
        <div className="alert alert-error">{error}</div>
        <Link to="/tasks" className="btn btn-secondary">
          Back to Tasks
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/tasks" style={{ fontSize: '0.85rem' }}>
            ← Back to Tasks
          </Link>
          <h1 style={{ marginTop: 4 }}>Task Detail</h1>
        </div>
        <button type="button" className="btn btn-danger" onClick={handleDeleteTask}>
          Delete Task
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {saveMessage && <div className="alert alert-success">{saveMessage}</div>}

      <div className="detail-grid">
        {/* Left column: Task form */}
        <section className="panel" aria-label="Task details">
          <form onSubmit={handleSave} noValidate>
            <div className="form-group">
              <label htmlFor="detail-title">Title *</label>
              <input
                id="detail-title"
                type="text"
                className="form-control"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (titleError) setTitleError('');
                }}
              />
              {titleError && <div className="field-error">{titleError}</div>}
            </div>

            <div className="form-group">
              <label htmlFor="detail-description">Description</label>
              <textarea
                id="detail-description"
                className="form-control"
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label htmlFor="detail-status">Status</label>
                <select
                  id="detail-status"
                  className="form-control"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="To do">To do</option>
                  <option value="Doing">Doing</option>
                  <option value="Done">Done</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="detail-priority">Priority</label>
                <select
                  id="detail-priority"
                  className="form-control"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="detail-due">Due Date</label>
                <input
                  id="detail-due"
                  type="date"
                  className="form-control"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </section>

        {/* Right column: Attachments & AI Demo Panels */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section className="panel" aria-label="Attachments">
            <h2 style={{ fontSize: '1.1rem', marginBottom: 12 }}>Attachments</h2>

            {uploadError && <div className="alert alert-error">{uploadError}</div>}

            <div
              className={`dropzone ${dragOver ? 'drag-over' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const file = e.dataTransfer.files?.[0];
                handleFileUpload(file);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  handleFileUpload(file);
                  e.target.value = '';
                }}
              />
              <p style={{ margin: '0 0 4px', fontWeight: 600 }}>
                {uploading ? 'Uploading...' : 'Drag & drop PNG/JPG here, or click to browse'}
              </p>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                PNG or JPG only, max 5 MB per file
              </span>
            </div>

            {task?.attachments?.length > 0 ? (
              <ul className="attachment-list">
                {task.attachments.map((att) => (
                  <li key={att._id} className="attachment-item">
                    <div>
                      <a href={att.url} target="_blank" rel="noreferrer">
                        {att.originalName}
                      </a>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {formatBytes(att.size)}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleRemoveAttachment(att._id)}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 12, marginBottom: 0 }}>
                No attachments uploaded yet.
              </p>
            )}
          </section>

          <section className="panel" aria-label="AI Summary">
            <h2 style={{ fontSize: '1.1rem', marginBottom: 8 }}>AI Summary (Demo)</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 0 }}>
              Simulated preview only: no AI or document-reading service is configured, and attachment contents are not analyzed.
            </p>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleGenerateSummary}>
              Generate Demo Summary
            </button>
            {summaryText && (
              <div className="alert alert-info" style={{ marginTop: 12, marginBottom: 0 }}>
                {summaryText}
              </div>
            )}
          </section>

          <section className="panel" aria-label="Ask Your Documents">
            <h2 style={{ fontSize: '1.1rem', marginBottom: 8 }}>Ask Your Documents (Demo)</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 0 }}>
              Simulated Q&amp;A only: does not read or cite uploaded attachment contents.
            </p>
            <form onSubmit={handleAskDocuments} style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                className="form-control"
                placeholder="Ask a question..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
              <button type="submit" className="btn btn-secondary btn-sm">
                Ask
              </button>
            </form>
            {qaAnswer && (
              <div className="alert alert-info" style={{ marginTop: 12, marginBottom: 0 }}>
                {qaAnswer}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
