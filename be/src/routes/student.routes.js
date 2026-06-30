const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/student.controller');
const { authenticate, requireManager, requireStudent } = require('../middlewares/auth.middleware');

// Sinh viên xem/sửa hồ sơ của mình (đặt TRƯỚC route /:id để tránh nhầm lẫn)
router.get('/me/profile', authenticate, requireStudent, ctrl.getMyProfile);
router.put('/me/profile', authenticate, requireStudent, ctrl.updateMyProfile);

// Quản lý quản lý danh sách sinh viên
router.get('/', authenticate, requireManager, ctrl.getAll);
router.post('/', authenticate, requireManager, ctrl.create);
router.get('/:id', authenticate, requireManager, ctrl.getById);
router.put('/:id', authenticate, requireManager, ctrl.update);

module.exports = router;
