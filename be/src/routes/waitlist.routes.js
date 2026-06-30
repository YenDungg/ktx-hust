const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/waitlist.controller');
const { authenticate, requireManager, requireStudent } = require('../middlewares/auth.middleware');

// Sinh viên
router.get('/my', authenticate, requireStudent, ctrl.getMy);
router.post('/register-room', authenticate, requireStudent, ctrl.registerRoom);
router.post('/change-room', authenticate, requireStudent, ctrl.changeRoom);
router.post('/leave-room', authenticate, requireStudent, ctrl.leaveRoom);
router.post('/extend', authenticate, requireStudent, ctrl.extendContract);
router.delete('/:id', authenticate, requireStudent, ctrl.cancel);

// Quản lý
router.get('/', authenticate, requireManager, ctrl.getAll);
router.put('/bulk-approve', authenticate, requireManager, ctrl.bulkApprove);
router.put('/:id/approve', authenticate, requireManager, ctrl.approve);
router.put('/:id/reject', authenticate, requireManager, ctrl.reject);


// Xem chi tiết (cả hai)
router.get('/:id', authenticate, ctrl.getById);

module.exports = router;
