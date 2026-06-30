const router = require("express").Router();
const ctrl = require("../controllers/marketplace.controller");
const { authenticate, requireManager } = require("../middlewares/auth.middleware");

// Public (có auth)
router.get("/", authenticate, ctrl.getApprovedItems);

// Admin
router.get("/admin", authenticate, requireManager, ctrl.getAllItems);
router.get("/admin/all", authenticate, requireManager, ctrl.getAllItems);
router.put("/:id/approve", authenticate, requireManager, ctrl.approveItem);
router.put("/:id/reject", authenticate, requireManager, ctrl.rejectItem);
router.put("/:id/hide", authenticate, requireManager, ctrl.hideItem);

// Sinh viên
router.get("/my", authenticate, ctrl.getMyItems);
router.post("/", authenticate, ctrl.createItem);
router.get("/:id/detail", authenticate, ctrl.getItemDetail);
router.put("/:id", authenticate, ctrl.updateItem);
router.delete("/:id", authenticate, ctrl.deleteItem);
router.post("/:id/interest", authenticate, ctrl.expressInterest);
router.get("/:id/interests", authenticate, ctrl.getItemInterests);
router.put("/:id/confirm-sale", authenticate, ctrl.confirmSale);

module.exports = router;
