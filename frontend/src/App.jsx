import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import TaskList from './pages/TaskList.jsx';
import TaskDetails from './pages/TaskDetails.jsx';
import TaskForm from './pages/TaskForm.jsx';
import Permissions from './pages/Permissions.jsx';

function ProtectedRoute({ children }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

function Nav() {
  const { token, logout, hasPermission } = useAuth();
  return (
    <nav style={{ display: 'flex', gap: 12, padding: 12, borderBottom: '1px solid #ddd' }}>
      <Link to="/">Tasks</Link>
      {!token && <Link to="/login">Login</Link>}
      {!token && <Link to="/register">Register</Link>}
        {token && <Link to="/permissions">Permissions</Link>}
      {token && hasPermission('task:add') && <Link to="/tasks/new">Create Task</Link>}
      {token && (
        <button onClick={logout} style={{ marginLeft: 'auto' }}>Logout</button>
      )}
    </nav>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Nav />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/permissions" element={<ProtectedRoute><Permissions /></ProtectedRoute>} />
        <Route path="/" element={<ProtectedRoute><TaskList /></ProtectedRoute>} />
        <Route path="/tasks/new" element={<ProtectedRoute><TaskForm mode="create" /></ProtectedRoute>} />
        <Route path="/tasks/:id" element={<ProtectedRoute><TaskDetails /></ProtectedRoute>} />
        <Route path="/tasks/:id/edit" element={<ProtectedRoute><TaskForm mode="edit" /></ProtectedRoute>} />
      </Routes>
    </AuthProvider>
  );
}


