import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { loginSuccess } = useAuth();

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await api.login(form);
      loginSuccess(res.token, res.user);
      navigate('/');
    } catch (e) {
      setError('Login failed');
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: '24px auto' }}>
      <h2>Login</h2>
      <form onSubmit={onSubmit}>
        <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button type="submit">Login</button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}


