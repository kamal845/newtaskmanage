const jwt = require('jsonwebtoken');
const User = require('../model/usermodel');

function authRequired(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Authentication required' });
  try {
    const secret = process.env.JWT_SECRET;
    const payload = jwt.verify(token, secret);
    req.user = payload; // { id, permissions, roleId }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

function permissionRequired(permission) {
  return (req, res, next) => {
    const userPermissions = (req.user && req.user.permissions) || [];
    if (!userPermissions.includes(permission)) {
      return res.status(403).json({ message: 'Forbidden: missing permission', permission });
    }
    next();
  };
}

async function attachFullUser(req, res, next) {
  if (!req.user || !req.user.id) return res.status(401).json({ message: 'Authentication required' });
  const user = await User.findById(req.user.id).populate('role');
  if (!user) return res.status(401).json({ message: 'User not found' });
  req.currentUser = user;
  next();
}

module.exports = { authRequired, permissionRequired, attachFullUser };


