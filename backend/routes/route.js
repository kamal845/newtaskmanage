const express = require('express');
const router = express.Router();

const ctrl = require('../controller/controller');
const { authRequired, permissionRequired } = require('../middleware/middleware');

// Auth
router.post('/api/auth/register', ctrl.register);
router.post('/api/auth/login', ctrl.login);

// Roles (protect as needed; here we expect an admin user to have role management permissions)
router.post('/api/roles', authRequired, ctrl.createRole);
router.get('/api/roles', authRequired, ctrl.listRoles);
router.put('/api/roles/:id', authRequired, ctrl.updateRole);
router.delete('/api/roles/:id', authRequired, ctrl.deleteRole);
router.post('/api/roles/assign', authRequired, ctrl.assignRoleToUser);
router.post('/api/users/permissions', authRequired, ctrl.setUserPermissions);

// Tasks with permission checks
router.post('/api/tasks', authRequired, permissionRequired('task:add'), ctrl.createTask);
router.get('/api/tasks', authRequired, permissionRequired('task:list'), ctrl.listTasks);
router.get('/api/tasks/:id', authRequired, permissionRequired('task:view'), ctrl.getTask);
router.put('/api/tasks/:id', authRequired, permissionRequired('task:edit'), ctrl.updateTask);
router.delete('/api/tasks/:id', authRequired, permissionRequired('task:delete'), ctrl.deleteTask);

module.exports = router;


