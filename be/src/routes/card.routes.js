const router = require("express").Router();
const ctrl = require("../controllers/card.controller");
const { authenticate, requireManager } = require("../middlewares/auth.middleware");

// Sinh viên
router.get("/my", authenticate, ctrl.getMyCard);
router.get("/my/requests", authenticate, ctrl.getMyRequests);
router.post("/request", authenticate, ctrl.requestReissue);

// Admin
router.get("/requests", authenticate, requireManager, ctrl.getAllRequests);
router.put("/requests/:id/approve", authenticate, requireManager, ctrl.approveRequest);
router.put("/requests/:id/reject", authenticate, requireManager, ctrl.rejectRequest);
router.put("/requests/:id/issue", authenticate, requireManager, ctrl.issueCard);

module.exports = router;
