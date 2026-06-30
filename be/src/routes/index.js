/**
 * routes/index.js – Gộp tất cả routes vào một chỗ
 * Dễ nhìn, dễ thêm module mới
 */
const express = require('express');
const router = express.Router();

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/students', require('./student.routes'));
router.use('/rooms', require('./room.routes'));
router.use('/periods', require('./period.routes'));
router.use('/waitlists', require('./waitlist.routes'));
router.use('/contracts', require('./contract.routes'));
router.use('/bills', require('./bill.routes'));
router.use('/incidents', require('./incident.routes'));
router.use('/assets', require('./asset.routes'));
router.use('/chat', require('./chat.routes'));
router.use('/dashboard', require('./dashboard.routes'));
router.use('/notifications', require('./notification.routes'));
router.use('/cards', require('./card.routes'));
router.use('/parking', require('./parking.routes'));
router.use('/marketplace', require('./marketplace.routes'));

module.exports = router;
