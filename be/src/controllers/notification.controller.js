const notificationService = require('../services/notification.service');

const getMy = (req, res, next) => {
  try {
    const data = notificationService.getMy(req.user.user_id, req.query);
    const unread = notificationService.getUnreadCount(req.user.user_id);
    res.json({ success: true, data, unread });
  } catch (err) { next(err); }
};

const markRead = (req, res, next) => {
  try {
    const data = notificationService.markRead(req.user.user_id, Number(req.params.id));
    res.json({ success: true, message: 'Đã đánh dấu đã đọc.', data });
  } catch (err) { next(err); }
};

const markAllRead = (req, res, next) => {
  try {
    const data = notificationService.markAllRead(req.user.user_id);
    res.json({ success: true, message: 'Đã đọc tất cả thông báo.', data });
  } catch (err) { next(err); }
};

module.exports = { getMy, markRead, markAllRead };
