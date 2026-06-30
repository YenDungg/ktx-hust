const db = require('../config/database');

// Lấy thông tin cá nhân người dùng hiện tại
const getMe = (userId) => {
  const user = db.prepare(`
    SELECT user_id, username, full_name, email, phone, birth_date, avatar, gender, date_joined, user_type, last_login
    FROM users WHERE user_id = ?
  `).get(userId);

  if (!user) throw { status: 404, message: 'Không tìm thấy tài khoản.' };

  // Lấy thêm hồ sơ chi tiết
  if (user.user_type === 'student') {
    user.student_profile = db.prepare('SELECT * FROM students WHERE user_id = ?').get(userId);
  } else if (user.user_type === 'manager') {
    user.manager_profile = db.prepare('SELECT * FROM managers WHERE user_id = ?').get(userId);
  }

  return user;
};

// Cập nhật thông tin cá nhân
const updateMe = (userId, data) => {
  const { full_name, phone, birth_date, avatar, gender } = data;

  db.prepare(`
    UPDATE users SET full_name = COALESCE(?, full_name),
                     phone = COALESCE(?, phone),
                     birth_date = COALESCE(?, birth_date),
                     avatar = COALESCE(?, avatar),
                     gender = COALESCE(?, gender)
    WHERE user_id = ?
  `).run(full_name, phone, birth_date, avatar, gender, userId);

  return getMe(userId);
};

module.exports = { getMe, updateMe };
