const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const User = require('../model/usermodel');
const Role = require('../model/rolemodel');
const Permission = require('../model/permissionmodel');
const Task = require('../model/taskmodel');

function signToken(user) {
  const secret = process.env.JWT_SECRET ;
  return jwt.sign(
    {
      id: user._id.toString(),
      permissions: user.permissions || [],
      roleId: user.role ? user.role.toString() : null
    },
    secret,
    { expiresIn: '7d' }
  );
}

// Auth
async function register(req, res) {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) return res.status(400).json({ message: 'Missing fields' });
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Email already registered' });
    const user = await User.create({ username, email, password, permissions: [] });
    const token = signToken(user);
    res.status(201).json({ token, user: { id: user._id, username: user.username, email: user.email, permissions: user.permissions } });
  } catch (e) {
    res.status(500).json({ message: 'Registration failed' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = signToken(user);
    res.json({ token, user: { id: user._id, username: user.username, email: user.email, permissions: user.permissions } });
  } catch (e) {
    res.status(500).json({ message: 'Login failed' });
  }
}

// Roles & Permissions
async function createRole(req, res) {
  try {
    const { name, description, permissions } = req.body;
    const role = await Role.create({ name, description, permissions: permissions || [] });
    res.status(201).json(role);
  } catch (e) {
    res.status(500).json({ message: 'Create role failed' });
  }
}

async function listRoles(req, res) {
  const roles = await Role.find();
  res.json(roles);
}

async function updateRole(req, res) {
  try {
    const role = await Role.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!role) return res.status(404).json({ message: 'Role not found' });
    res.json(role);
  } catch (e) {
    res.status(500).json({ message: 'Update role failed' });
  }
}

async function deleteRole(req, res) {
  await Role.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}

async function assignRoleToUser(req, res) {
  const { userId, roleId } = req.body;
  const role = await Role.findById(roleId);
  const user = await User.findByIdAndUpdate(userId, { role: roleId }, { new: true });
  if (!user || !role) return res.status(404).json({ message: 'User or role not found' });
  res.json(user);
}

async function setUserPermissions(req, res) {
  const { userId, permissions } = req.body;
  const user = await User.findByIdAndUpdate(userId, { permissions: permissions || [] }, { new: true });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
}

// Tasks
function buildDueDateFilter(key) {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (key === 'today') return { $gte: startOfDay, $lt: endOfDay };
  if (key === 'thisWeek') {
    const day = now.getDay();
    const diffToMonday = (day + 6) % 7; // Monday=0
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMonday);
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7);
    return { $gte: start, $lt: end };
  }
  if (key === 'overdue') return { $lt: startOfDay };
  return undefined;
}

async function createTask(req, res) {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    const task = await Task.create({ title, description, status, priority, dueDate, user: req.user.id });
    res.status(201).json(task);
  } catch (e) {
    res.status(400).json({ message: 'Create task failed' });
  }
}

async function listTasks(req, res) {
  const { q, status, priority, dueDateFilter } = req.query;
  const query = { user: req.user.id };
  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (dueDateFilter) {
    const r = buildDueDateFilter(dueDateFilter);
    if (r) query.dueDate = r;
  }
  let mongoQuery = Task.find(query).sort({ createdAt: -1 });
  if (q) mongoQuery = mongoQuery.find({ $text: { $search: q } });
  const tasks = await mongoQuery.exec();
  res.json(tasks);
}

async function getTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (task.user.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' });
  res.json(task);
}

async function updateTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (task.user.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' });
  const updatable = ['title', 'description', 'status', 'priority', 'dueDate'];
  updatable.forEach((k) => {
    if (k in req.body) task[k] = req.body[k];
  });
  await task.save();
  res.json(task);
}

async function deleteTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (task.user.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' });
  await task.deleteOne();
  res.json({ ok: true });
}

module.exports = {
  register,
  login,
  createRole,
  listRoles,
  updateRole,
  deleteRole,
  assignRoleToUser,
  setUserPermissions,
  createTask,
  listTasks,
  getTask,
  updateTask,
  deleteTask
};
