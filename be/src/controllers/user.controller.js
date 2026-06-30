const userService = require('../services/user.service');

// GET /api/users/me
const getMe = (req, res, next) => {
  try {
    const data = userService.getMe(req.user.user_id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

// PUT /api/users/me
const updateMe = (req, res, next) => {
  try {
    const data = userService.updateMe(req.user.user_id, req.body);
    res.json({ success: true, message: 'Cập nhật thành công.', data });
  } catch (err) { next(err); }
};

module.exports = { getMe, updateMe };
