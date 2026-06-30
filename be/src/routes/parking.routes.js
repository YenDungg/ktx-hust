const router = require("express").Router();
const ctrl = require("../controllers/parking.controller");
const { authenticate, requireManager } = require("../middlewares/auth.middleware");

// Sinh viên
router.get("/my", authenticate, ctrl.getMyParking);
router.post("/register", authenticate, ctrl.registerParking);
router.put("/:id/extend", authenticate, ctrl.extendParking);
router.put("/:id/cancel", authenticate, ctrl.cancelParking);
router.delete("/:id", authenticate, ctrl.cancelParking);

// Admin
router.get("/", authenticate, requireManager, ctrl.getAllParkings);
router.put("/:id/approve", authenticate, requireManager, ctrl.approveParking);
router.put("/:id/reject", authenticate, requireManager, ctrl.rejectParking);
router.get("/logs", authenticate, requireManager, ctrl.getParkingLogs);
router.post("/:id/log", authenticate, requireManager, ctrl.logAction);

module.exports = router;
