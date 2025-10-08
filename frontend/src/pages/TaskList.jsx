import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { api } from '../lib/api';

export default function TaskList() {
  const { token, hasPermission } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(() => ({
    q: searchParams.get('q') || '',
    status: searchParams.get('status') || '',
    priority: searchParams.get('priority') || '',
    dueDateFilter: searchParams.get('dueDateFilter') || ''
  }), [searchParams]);

  useEffect(() => {
    if (!hasPermission('task:list')) return;
    (async () => {
      try {
        const data = await api.listTasks(token, Object.fromEntries(Object.entries(filters).filter(([_, v]) => v)));
        setTasks(data);
      } catch (e) {
        setError('Failed to load tasks');
      }
    })();
  }, [token, filters, hasPermission]);

  function updateFilter(k, v) {
    const next = new URLSearchParams(searchParams);
    if (v) next.set(k, v); else next.delete(k);
    setSearchParams(next);
  }

  return (
    <div style={{ maxWidth: 900, margin: '16px auto' }}>
      <h2>Tasks</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 8 }}>
        <input placeholder="Search title/description" value={filters.q} onChange={(e) => updateFilter('q', e.target.value)} />
        <select value={filters.status} onChange={(e) => updateFilter('status', e.target.value)}>
          <option value="">Status</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>
        <select value={filters.priority} onChange={(e) => updateFilter('priority', e.target.value)}>
          <option value="">Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <select value={filters.dueDateFilter} onChange={(e) => updateFilter('dueDateFilter', e.target.value)}>
          <option value="">Due Date</option>
          <option value="today">Today</option>
          <option value="thisWeek">This Week</option>
          <option value="overdue">Overdue</option>
        </select>
      </div>
      {hasPermission('task:add') && <div style={{ marginTop: 12 }}><Link to="/tasks/new">+ Create Task</Link></div>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <ul style={{ marginTop: 16, display: 'grid', gap: 8, padding: 0, listStyle: 'none' }}>
        {tasks.map(t => (
          <li key={t._id} style={{ border: '1px solid #ddd', padding: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>{t.title}</strong>
              <span>{t.priority} · {t.status}</span>
            </div>
            <div style={{ marginTop: 6 }}>{t.description}</div>
            <div style={{ marginTop: 6 }}>
              <Link to={`/tasks/${t._id}`}>View</Link>
              {hasPermission('task:edit') && <span> · <Link to={`/tasks/${t._id}/edit`}>Edit</Link></span>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}


