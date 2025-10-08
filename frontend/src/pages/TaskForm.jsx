import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { api } from '../lib/api';

export default function TaskForm({ mode }) {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', status: 'pending', priority: 'medium', dueDate: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (mode === 'edit' && id) {
      (async () => {
        try {
          const t = await api.getTask(token, id);
          setForm({
            title: t.title || '',
            description: t.description || '',
            status: t.status || 'pending',
            priority: t.priority || 'medium',
            dueDate: t.dueDate ? new Date(t.dueDate).toISOString().slice(0, 10) : ''
          });
        } catch (e) {
          setError('Failed to load');
        }
      })();
    }
  }, [mode, id, token]);

  async function onSubmit(e) {
    e.preventDefault();
    try {
      const body = { ...form };
      if (!body.dueDate) delete body.dueDate; else body.dueDate = new Date(body.dueDate);
      if (mode === 'create') await api.createTask(token, body);
      else await api.updateTask(token, id, body);
      navigate('/');
    } catch (e) {
      setError('Save failed');
    }
  }

  return (
    <div style={{ maxWidth: 600, margin: '16px auto' }}>
      <h2>{mode === 'create' ? 'Create Task' : 'Edit Task'}</h2>
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: 8 }}>
        <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <div style={{ display: 'flex', gap: 8 }}>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
          <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
        </div>
        <button type="submit">Save</button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}


