const express = require('express');
const router = express.Router();
const dashboardService = require('../services/dashboard.service');
const { authenticate, requireManager } = require('../middlewares/auth.middleware');

router.get('/stats', authenticate, requireManager, (req, res, next) => {
  try {
    const data = dashboardService.getStats();
    res.json({ success: true, data });
  } catch (err) { next(err); }
});

module.exports = router;
