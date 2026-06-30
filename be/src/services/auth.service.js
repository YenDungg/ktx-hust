const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const db = require('../config/database');

// -------------------------------------------------------
// Cấu hình nodemailer (Gmail)
// -------------------------------------------------------
const createTransporter = () =>
  nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });

// -------------------------------------------------------
// Tạo JWT token
// -------------------------------------------------------
const generateToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// -------------------------------------------------------
// Đăng ký tài khoản mới
// -------------------------------------------------------
const register = (data) => {
  const { username, password, full_name, email, phone, birth_date, gender, user_type } = data;

  // Kiểm tra username đã tồn tại chưa
  const existUser = db.prepare('SELECT user_id FROM users WHERE username = ?').get(username);
  if (existUser) throw { status: 409, message: 'Tên đăng nhập đã tồn tại.' };

  // Kiểm tra email đã tồn tại chưa
  const existEmail = db.prepare('SELECT user_id FROM users WHERE email = ?').get(email);
  if (existEmail) throw { status: 409, message: 'Email đã được sử dụng.' };

  // Mã hóa mật khẩu
  const hashedPassword = bcrypt.hashSync(password, 10);

  const result = db.prepare(`
    INSERT INTO users (username, password, full_name, email, phone, birth_date, gender, user_type)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(username, hashedPassword, full_name, email, phone || null, birth_date || null, gender || null, user_type || 'student');

  const userId = result.lastInsertRowid;

  // Nếu là sinh viên, tạo hồ sơ student tự động
  if (user_type === 'student' || !user_type) {
    const studentCode = `SV${Date.now()}`.slice(0, 15);
    db.prepare(`
      INSERT INTO students (user_id, student_code) VALUES (?, ?)
    `).run(userId, studentCode);
  }

  return { userId, username, user_type: user_type || 'student' };
};

// -------------------------------------------------------
// Đăng nhập
// -------------------------------------------------------
const login = (username, password) => {
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);

  if (!user) throw { status: 401, message: 'Tên đăng nhập hoặc mật khẩu không đúng.' };
  if (!user.is_active) throw { status: 403, message: 'Tài khoản đã bị khóa. Liên hệ quản lý.' };

  const isMatch = bcrypt.compareSync(password, user.password);
  if (!isMatch) throw { status: 401, message: 'Tên đăng nhập hoặc mật khẩu không đúng.' };

  // Cập nhật last_login
  db.prepare("UPDATE users SET last_login = datetime('now','localtime') WHERE user_id = ?").run(user.user_id);

  const token = generateToken(user.user_id);

  // Lấy thêm thông tin hồ sơ tùy loại user
  let profile = null;
  if (user.user_type === 'student') {
    profile = db.prepare('SELECT * FROM students WHERE user_id = ?').get(user.user_id);
  } else if (user.user_type === 'manager') {
    profile = db.prepare('SELECT * FROM managers WHERE user_id = ?').get(user.user_id);
  }

  return {
    token,
    user: {
      user_id: user.user_id,
      username: user.username,
      full_name: user.full_name,
      email: user.email,
      phone: user.phone,
      gender: user.gender,
      avatar: user.avatar,
      user_type: user.user_type,
      profile,
    },
  };
};

// -------------------------------------------------------
// Quên mật khẩu – Gửi OTP qua email
// -------------------------------------------------------
const forgotPassword = async (email) => {
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) throw { status: 404, message: 'Email không tồn tại trong hệ thống.' };

  // Tạo OTP 6 số ngẫu nhiên
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // Hết hạn sau 10 phút

  // Lưu OTP vào database
  db.prepare("UPDATE users SET otp_code = ?, otp_expires = ? WHERE user_id = ?")
    .run(otp, otpExpires.toISOString(), user.user_id);

  // Gửi email
  const transporter = createTransporter();
  await transporter.sendMail({
    from: `"KTX - Ký Túc Xá" <${process.env.GMAIL_USER}>`,
    to: email,
    subject: 'Mã OTP đặt lại mật khẩu',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #cf0624;">Đặt lại mật khẩu KTX</h2>
        <p>Xin chào <strong>${user.full_name}</strong>,</p>
        <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu của bạn. Đây là mã OTP:</p>
        <div style="background: #f5f5f5; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
          <h1 style="color: #cf0624; letter-spacing: 8px; font-size: 36px;">${otp}</h1>
        </div>
        <p><strong>Mã OTP có hiệu lực trong 10 phút.</strong></p>
        <p>Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.</p>
        <hr/>
        <p style="color: #888; font-size: 12px;">Hệ thống Quản lý Ký Túc Xá</p>
      </div>
    `,
  });

  return { message: 'OTP đã được gửi đến email của bạn.' };
};

// -------------------------------------------------------
// Xác minh OTP
// -------------------------------------------------------
const verifyOtp = (email, otp) => {
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) throw { status: 404, message: 'Email không tồn tại.' };
  if (!user.otp_code) throw { status: 400, message: 'Chưa có yêu cầu đặt lại mật khẩu.' };
  if (user.otp_code !== otp) throw { status: 400, message: 'Mã OTP không đúng.' };
  if (new Date() > new Date(user.otp_expires)) throw { status: 400, message: 'Mã OTP đã hết hạn.' };

  return { valid: true };
};

// -------------------------------------------------------
// Đặt lại mật khẩu
// -------------------------------------------------------
const resetPassword = (email, otp, newPassword) => {
  // Xác minh OTP trước
  verifyOtp(email, otp);

  const user = db.prepare('SELECT user_id FROM users WHERE email = ?').get(email);
  const hashedPassword = bcrypt.hashSync(newPassword, 10);

  db.prepare('UPDATE users SET password = ?, otp_code = NULL, otp_expires = NULL WHERE user_id = ?')
    .run(hashedPassword, user.user_id);

  return { message: 'Đặt lại mật khẩu thành công.' };
};

// -------------------------------------------------------
// Đổi mật khẩu (khi đã đăng nhập)
// -------------------------------------------------------
const changePassword = (userId, currentPassword, newPassword) => {
  const user = db.prepare('SELECT * FROM users WHERE user_id = ?').get(userId);
  if (!user) throw { status: 404, message: 'Tài khoản không tồn tại.' };

  const isMatch = bcrypt.compareSync(currentPassword, user.password);
  if (!isMatch) throw { status: 400, message: 'Mật khẩu hiện tại không đúng.' };

  const hashedPassword = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE users SET password = ? WHERE user_id = ?').run(hashedPassword, userId);

  return { message: 'Đổi mật khẩu thành công.' };
};

module.exports = { register, login, forgotPassword, verifyOtp, resetPassword, changePassword };
