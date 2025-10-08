import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { api } from '../lib/api';

export default function TaskDetails() {
  const { id } = useParams();
  const { token, hasPermission } = useAuth();
  const [task, setTask] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const data = await api.getTask(token, id);
        setTask(data);
      } catch (e) {
        setError('Failed to load task');
      }
    })();
  }, [token, id]);

  async function onDelete() {
    if (!confirm('Delete this task?')) return;
    try {
      await api.deleteTask(token, id);
      navigate('/');
    } catch (e) {
      setError('Delete failed');
    }
  }

  if (!task) return <div style={{ padding: 16 }}>Loading...</div>;
  return (
    <div style={{ maxWidth: 700, margin: '16px auto' }}>
      <h2>{task.title}</h2>
      <p>{task.description}</p>
      <p>Status: {task.status} · Priority: {task.priority}</p>
      {task.dueDate && <p>Due: {new Date(task.dueDate).toLocaleDateString()}</p>}
      <div style={{ display: 'flex', gap: 12 }}>
        <Link to="/">Back</Link>
        {hasPermission('task:edit') && <Link to={`/tasks/${id}/edit`}>Edit</Link>}
        {hasPermission('task:delete') && <button onClick={onDelete}>Delete</button>}
      </div>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}


