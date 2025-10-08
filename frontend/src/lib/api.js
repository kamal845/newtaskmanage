export const api = {
  async request(path, { method = 'GET', body, token } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `Request failed: ${res.status}`);
    }
    const ct = res.headers.get('content-type') || '';
    return ct.includes('application/json') ? res.json() : res.text();
  },
  register(data) { return this.request('/api/auth/register', { method: 'POST', body: data }); },
  login(data) { return this.request('/api/auth/login', { method: 'POST', body: data }); },
  setUserPermissions(token, data) { return this.request('/api/users/permissions', { method: 'POST', body: data, token }); },
  listTasks(token, params = {}) {
    const q = new URLSearchParams(params).toString();
    return this.request(`/api/tasks${q ? `?${q}` : ''}`, { token });
  },
  getTask(token, id) { return this.request(`/api/tasks/${id}`, { token }); },
  createTask(token, data) { return this.request('/api/tasks', { method: 'POST', body: data, token }); },
  updateTask(token, id, data) { return this.request(`/api/tasks/${id}`, { method: 'PUT', body: data, token }); },
  deleteTask(token, id) { return this.request(`/api/tasks/${id}`, { method: 'DELETE', token }); }
};


