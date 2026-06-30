const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/bill.controller');
const { authenticate, requireManager, requireStudent } = require('../middlewares/auth.middleware');

router.get('/my', authenticate, requireStudent, ctrl.getMy);
router.put('/:id/pay', authenticate, requireStudent, ctrl.pay);

router.get('/', authenticate, requireManager, ctrl.getAll);
router.post('/utility', authenticate, requireManager, ctrl.createUtilityBill);
router.put('/:id', authenticate, requireManager, ctrl.update);

router.get('/:id', authenticate, ctrl.getById);

module.exports = router;
