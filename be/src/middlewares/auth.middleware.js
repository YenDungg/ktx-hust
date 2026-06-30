const jwt = require('jsonwebtoken');
const db = require('../config/database');

/**
 * Middleware xác thực JWT token
 * Gắn thông tin user vào req.user để các controller sử dụng
 */
const authenticate = (req, res, next) => {
  // Lấy token từ header Authorization: Bearer <token>
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Bạn chưa đăng nhập. Vui lòng đăng nhập để tiếp tục.',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Kiểm tra user còn tồn tại và còn hoạt động trong DB
    const user = db.prepare('SELECT user_id, username, user_type, is_active FROM users WHERE user_id = ?').get(decoded.userId);

    if (!user) {
      return res.status(401).json({ success: false, message: 'Tài khoản không tồn tại.' });
    }
    if (!user.is_active) {
      return res.status(403).json({ success: false, message: 'Tài khoản đã bị khóa. Liên hệ quản lý.' });
    }

    req.user = user; // Gắn thông tin user vào request
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token không hợp lệ hoặc đã hết hạn.' });
  }
};

/**
 * Middleware kiểm tra quyền quản lý (manager)
 * Phải dùng sau authenticate
 */
const requireManager = (req, res, next) => {
  if (req.user.user_type !== 'manager') {
    return res.status(403).json({
      success: false,
      message: 'Chỉ quản lý mới có quyền thực hiện thao tác này.',
    });
  }
  next();
};

/**
 * Middleware kiểm tra quyền sinh viên
 * Phải dùng sau authenticate
 */
const requireStudent = (req, res, next) => {
  if (req.user.user_type !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Chỉ sinh viên mới có quyền thực hiện thao tác này.',
    });
  }
  next();
};

module.exports = { authenticate, requireManager, requireStudent };
