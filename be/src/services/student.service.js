const db = require('../config/database');

// Lấy danh sách tất cả sinh viên (quản lý)
const getAll = ({ search = '', page = 1, limit = 10 } = {}) => {
  const offset = (page - 1) * limit;
  const keyword = `%${search}%`;

  const students = db.prepare(`
    SELECT s.*, u.full_name, u.email, u.phone, u.gender, u.is_active, u.avatar, u.username
    FROM students s
    JOIN users u ON s.user_id = u.user_id
    WHERE u.full_name LIKE ? OR s.student_code LIKE ?
    ORDER BY s.student_id DESC
    LIMIT ? OFFSET ?
  `).all(keyword, keyword, limit, offset);

  const total = db.prepare(`
    SELECT COUNT(*) as count FROM students s
    JOIN users u ON s.user_id = u.user_id
    WHERE u.full_name LIKE ? OR s.student_code LIKE ?
  `).get(keyword, keyword).count;

  return { data: students, total, page: Number(page), limit: Number(limit) };
};

// Lấy thông tin chi tiết một sinh viên
const getById = (studentId) => {
  const student = db.prepare(`
    SELECT s.*, u.full_name, u.email, u.phone, u.gender, u.is_active, u.avatar, u.birth_date, u.username, u.date_joined
    FROM students s
    JOIN users u ON s.user_id = u.user_id
    WHERE s.student_id = ?
  `).get(studentId);

  if (!student) throw { status: 404, message: 'Không tìm thấy sinh viên.' };

  // Lấy người thân
  student.relatives = db.prepare('SELECT * FROM relatives WHERE student_id = ?').all(studentId);

  // Lấy hợp đồng hiện tại
  student.current_contract = db.prepare(`
    SELECT c.*, r.room_number, r.price as room_price, b.name as building_name,
           rp.name as period_name, rp.started_date, rp.end_date
    FROM contracts c
    JOIN rooms r ON c.room_id = r.room_id
    JOIN buildings b ON r.building_id = b.building_id
    LEFT JOIN registration_periods rp ON c.period_id = rp.period_id
    WHERE c.student_id = ? AND c.status IN ('active', 'pending_payment')
    ORDER BY CASE c.status WHEN 'active' THEN 0 ELSE 1 END
    LIMIT 1
  `).get(studentId);

  student.requests = db.prepare(`
    SELECT w.*, r.room_number as desired_room_number, b.name as desired_building_name
    FROM waitlists w
    LEFT JOIN rooms r ON w.desired_room_id = r.room_id
    LEFT JOIN buildings b ON r.building_id = b.building_id
    WHERE w.student_id = ?
    ORDER BY w.created_at DESC
  `).all(studentId);

  student.bills = db.prepare(`
    SELECT *
    FROM bills
    WHERE student_id = ?
    ORDER BY created_date DESC
  `).all(studentId);

  return student;
};

// Thêm sinh viên mới (quản lý)
const create = (data) => {
  const { username, password, full_name, email, phone, birth_date, gender,
    student_code, class_name, department, intake, cccd, permanent_address, priority_group } = data;

  const bcrypt = require('bcryptjs');
  const hashedPassword = bcrypt.hashSync(password || 'password123', 10);

  const createStudentTx = db.transaction(() => {
    const userId = db.prepare(`
      INSERT INTO users (username, password, full_name, email, phone, birth_date, gender, user_type)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'student')
    `).run(username, hashedPassword, full_name, email, phone, birth_date, gender).lastInsertRowid;

    const studentId = db.prepare(`
      INSERT INTO students (user_id, student_code, class_name, department, intake, cccd, permanent_address, priority_group)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(userId, student_code, class_name, department, intake, cccd, permanent_address, priority_group).lastInsertRowid;

    return { userId, studentId };
  });

  return createStudentTx();
};

// Cập nhật thông tin sinh viên (quản lý)
const update = (studentId, data) => {
  const student = db.prepare('SELECT * FROM students WHERE student_id = ?').get(studentId);
  if (!student) throw { status: 404, message: 'Không tìm thấy sinh viên.' };

  const { full_name, email, phone, birth_date, gender,
    class_name, department, intake, cccd, permanent_address, priority_group } = data;

  db.transaction(() => {
    db.prepare(`
      UPDATE users SET full_name = COALESCE(?, full_name),
                       email = COALESCE(?, email),
                       phone = COALESCE(?, phone),
                       birth_date = COALESCE(?, birth_date),
                       gender = COALESCE(?, gender)
      WHERE user_id = ?
    `).run(full_name, email, phone, birth_date, gender, student.user_id);

    db.prepare(`
      UPDATE students SET class_name = COALESCE(?, class_name),
                          department = COALESCE(?, department),
                          intake = COALESCE(?, intake),
                          cccd = COALESCE(?, cccd),
                          permanent_address = COALESCE(?, permanent_address),
                          priority_group = COALESCE(?, priority_group)
      WHERE student_id = ?
    `).run(class_name, department, intake, cccd, permanent_address, priority_group, studentId);
  })();

  return getById(studentId);
};

// Sinh viên xem hồ sơ của chính mình
const getMyProfile = (userId) => {
  const student = db.prepare(`
    SELECT s.*, u.full_name, u.email, u.phone, u.gender, u.avatar, u.birth_date, u.username
    FROM students s JOIN users u ON s.user_id = u.user_id
    WHERE s.user_id = ?
  `).get(userId);

  if (!student) throw { status: 404, message: 'Không tìm thấy hồ sơ sinh viên.' };

  student.relatives = db.prepare('SELECT * FROM relatives WHERE student_id = ?').all(student.student_id);
  student.current_contract = db.prepare(`
    SELECT c.*, r.room_number, r.price as room_price, b.name as building_name,
           rp.name as period_name, rp.started_date, rp.end_date
    FROM contracts c
    JOIN rooms r ON c.room_id = r.room_id
    JOIN buildings b ON r.building_id = b.building_id
    LEFT JOIN registration_periods rp ON c.period_id = rp.period_id
    WHERE c.student_id = ? AND c.status = 'active' LIMIT 1
  `).get(student.student_id);

  return student;
};

// Sinh viên cập nhật hồ sơ của mình
const updateMyProfile = (userId, data) => {
  const student = db.prepare('SELECT * FROM students WHERE user_id = ?').get(userId);
  if (!student) throw { status: 404, message: 'Không tìm thấy hồ sơ sinh viên.' };

  const {
    phone,
    email,
    full_name,
    birth_date,
    gender,
    permanent_address,
    personal_email,
    ethnicity,
    nationality,
  } = data;

  // Sanitize undefined → null cho sql.js
  const safe = (v) => (v !== undefined ? v : null);

  db.prepare(`
    UPDATE users
    SET phone       = COALESCE(?, phone),
        email       = COALESCE(?, email),
        full_name   = COALESCE(?, full_name),
        birth_date  = COALESCE(?, birth_date),
        gender      = COALESCE(?, gender)
    WHERE user_id = ?
  `).run(safe(phone), safe(email), safe(full_name), safe(birth_date), safe(gender), userId);

  db.prepare(`
    UPDATE students
    SET permanent_address = COALESCE(?, permanent_address),
        personal_email    = COALESCE(?, personal_email),
        ethnicity         = COALESCE(?, ethnicity),
        nationality       = COALESCE(?, nationality)
    WHERE student_id = ?
  `).run(safe(permanent_address), safe(personal_email), safe(ethnicity), safe(nationality), student.student_id);

  return getMyProfile(userId);
};


module.exports = { getAll, getById, create, update, getMyProfile, updateMyProfile };
