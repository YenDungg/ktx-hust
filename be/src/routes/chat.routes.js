const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/chat.controller');
const { authenticate, requireManager } = require('../middlewares/auth.middleware');

// Kênh chat
router.get('/channels', authenticate, ctrl.getMyChannels);
router.post('/channels', authenticate, requireManager, ctrl.createChannel);
router.delete('/channels/:id', authenticate, requireManager, ctrl.deleteChannel);

// Tin nhắn
router.get('/channels/:id/messages', authenticate, ctrl.getMessages);
router.post('/channels/:id/messages', authenticate, ctrl.sendMessage);
router.delete('/messages/:msgId', authenticate, requireManager, ctrl.deleteMessage);
router.post('/messages/:msgId/report', authenticate, ctrl.reportMessage);
router.get('/reports', authenticate, requireManager, ctrl.getMessageReports);
router.put('/reports/:id/resolve', authenticate, requireManager, ctrl.resolveMessageReport);

module.exports = router;
