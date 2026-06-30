const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/asset.controller');
const { authenticate, requireManager } = require('../middlewares/auth.middleware');

// Loại tài sản (hỗ trợ ?scope=room|personal&search=...)
router.get('/types', authenticate, ctrl.getAllTypes);
router.post('/types', authenticate, requireManager, ctrl.createType);
router.put('/types/:id', authenticate, requireManager, ctrl.updateType);
router.delete('/types/:id', authenticate, requireManager, ctrl.deleteType);

// Đồ chung – gán vào phòng
router.get('/rooms/:roomId', authenticate, ctrl.getRoomAssets);
router.post('/rooms/:roomId', authenticate, requireManager, ctrl.assignAsset);
router.put('/room-assets/:assetId', authenticate, requireManager, ctrl.updateRoomAsset);
router.delete('/room-assets/:assetId', authenticate, requireManager, ctrl.deleteRoomAsset);

// Đồ cá nhân – gán cho sinh viên
router.get('/personal/student/:studentId', authenticate, ctrl.getStudentPersonalAssets);
router.get('/personal/room/:roomId', authenticate, requireManager, ctrl.getRoomPersonalAssets);
router.get('/personal/room/:roomId/inventory', authenticate, requireManager, ctrl.getRoomPersonalInventory);
router.post('/personal/room/:roomId/allocate', authenticate, requireManager, ctrl.allocatePersonalUnits);
router.get('/personal/units/:assetUnitId/history', authenticate, requireManager, ctrl.getPersonalUnitHistory);
router.post('/personal/units/:assetUnitId/assign', authenticate, requireManager, ctrl.assignPersonalUnit);
router.put('/personal/units/:assetUnitId/repair', authenticate, requireManager, ctrl.repairPersonalUnit);
router.put('/personal/units/:assetUnitId/retire', authenticate, requireManager, ctrl.retirePersonalUnit);
router.put('/personal/:personalAssetId', authenticate, requireManager, ctrl.updatePersonalAsset);
router.put('/personal/:personalAssetId/return', authenticate, requireManager, ctrl.returnPersonalAsset);

module.exports = router;
