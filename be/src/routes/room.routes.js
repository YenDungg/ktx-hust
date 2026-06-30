const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/room.controller');
const { authenticate, requireManager } = require('../middlewares/auth.middleware');

// ===== PUBLIC (không cần token) – dùng cho chatbot =====
router.get('/public/buildings', ctrl.getPublicBuildings);   // Tòa nhà + thống kê phòng
router.get('/public', ctrl.getPublicRooms);                 // Danh sách phòng (lọc theo building, status)

// Tòa nhà (cần auth)
router.get('/buildings', authenticate, ctrl.getAllBuildings);
router.post('/buildings', authenticate, requireManager, ctrl.createBuilding);

// Phòng (cần auth)
router.get('/available', authenticate, ctrl.getAvailableRooms);  // Phải trước /:id
router.get('/', authenticate, ctrl.getAllRooms);
router.post('/', authenticate, requireManager, ctrl.createRoom);
router.get('/:id', authenticate, ctrl.getRoomById);
router.put('/:id', authenticate, requireManager, ctrl.updateRoom);

module.exports = router;
