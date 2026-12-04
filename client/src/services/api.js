const API_BASE = '/api/v1';

async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? { ...(options.headers || {}) }
    : { 'Content-Type': 'application/json', ...(options.headers || {}) };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Request failed');
    err.status = res.status;
    throw err;
  }
  return data;
}

export const authApi = {
  signup: (payload) =>
    request('/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
};

export const taskApi = {
  list: ({ status, priority, search } = {}) => {
    const params = new URLSearchParams();
    if (status && status !== 'All') params.set('status', status);
    if (priority && priority !== 'All') params.set('priority', priority);
    if (search && search.trim()) params.set('search', search.trim());
    const qs = params.toString();
    return request(`/tasks${qs ? `?${qs}` : ''}`);
  },
  get: (id) => request(`/tasks/${id}`),
  create: (payload) =>
    request('/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    request(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  remove: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
  uploadAttachment: (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request(`/tasks/${id}/attachments`, {
      method: 'POST',
      body: formData,
    });
  },
  deleteAttachment: (id, attachmentId) =>
    request(`/tasks/${id}/attachments/${attachmentId}`, { method: 'DELETE' }),
  recentActivity: () => request('/tasks/activity/recent'),
};

export const adminApi = {
  getUsers: (page = 1, limit = 10) =>
    request(`/admin/users?page=${page}&limit=${limit}`),
};
