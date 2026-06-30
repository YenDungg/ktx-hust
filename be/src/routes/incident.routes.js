const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/incident.controller');
const { authenticate, requireManager, requireStudent } = require('../middlewares/auth.middleware');

router.get('/my', authenticate, requireStudent, ctrl.getMy);
router.post('/', authenticate, requireStudent, ctrl.create);

router.get('/', authenticate, requireManager, ctrl.getAll);
router.put('/:id/status', authenticate, requireManager, ctrl.updateStatus);

router.get('/:id', authenticate, ctrl.getById);

module.exports = router;
