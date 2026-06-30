const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/user.controller');
const { authenticate } = require('../middlewares/auth.middleware');

router.use(authenticate); // Tất cả endpoint cần đăng nhập

router.get('/me', ctrl.getMe);
router.put('/me', ctrl.updateMe);

module.exports = router;
