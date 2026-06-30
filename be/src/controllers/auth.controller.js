const authService = require('../services/auth.service');

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const result = authService.register(req.body);
    res.status(201).json({ success: true, message: 'Đăng ký thành công.', data: result });
  } catch (err) { next(err); }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const result = authService.login(username, password);
    res.json({ success: true, message: 'Đăng nhập thành công.', data: result });
  } catch (err) { next(err); }
};

// POST /api/auth/forgot-password
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const result = await authService.forgotPassword(email);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

// POST /api/auth/verify-otp
const verifyOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const result = authService.verifyOtp(email, otp);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

// POST /api/auth/reset-password
const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;
    const result = authService.resetPassword(email, otp, newPassword);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

// POST /api/auth/change-password  (cần đăng nhập)
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const result = authService.changePassword(req.user.user_id, currentPassword, newPassword);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

module.exports = { register, login, forgotPassword, verifyOtp, resetPassword, changePassword };
