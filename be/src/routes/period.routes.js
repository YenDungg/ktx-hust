const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/period.controller');
const { authenticate, requireManager } = require('../middlewares/auth.middleware');

// PUBLIC – không cần token, dùng cho chatbot
router.get('/public/active', ctrl.getPublicActive);

router.get('/active', authenticate, ctrl.getActive);
router.get('/', authenticate, ctrl.getAll);
router.get('/:id', authenticate, ctrl.getById);
router.post('/', authenticate, requireManager, ctrl.create);
router.put('/:id', authenticate, requireManager, ctrl.update);

module.exports = router;
