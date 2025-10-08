import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { api } from '../lib/api';

const ALL = ['task:add','task:edit','task:view','task:list','task:delete'];

export default function Permissions() {
  const { token, user, logout } = useAuth();
  const [selected, setSelected] = useState(() => new Set(user?.permissions || []));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  function toggle(p) {
    const next = new Set(selected);
    if (next.has(p)) next.delete(p); else next.add(p);
    setSelected(next);
  }

  async function onSave() {
    try {
      setSaving(true);
      await api.setUserPermissions(token, { userId: user.id, permissions: Array.from(selected) });
      alert('Permissions updated. Please log in again.');
      logout();
      navigate('/login');
    } catch (e) {
      setError('Failed to save');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ maxWidth: 500, margin: '16px auto' }}>
      <h2>Permissions</h2>
      <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 8 }}>
        {ALL.map(p => (
          <li key={p}>
            <label>
              <input type="checkbox" checked={selected.has(p)} onChange={() => toggle(p)} /> {p}
            </label>
          </li>
        ))}
      </ul>
      <button onClick={onSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}


