const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/contract.controller');
const { authenticate, requireManager, requireStudent } = require('../middlewares/auth.middleware');

router.get('/my', authenticate, requireStudent, ctrl.getMy);
router.get('/', authenticate, requireManager, ctrl.getAll);
router.get('/:id', authenticate, ctrl.getById);

module.exports = router;
