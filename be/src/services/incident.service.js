const db = require('../config/database');
const notificationService = require('./notification.service');

// Lấy danh sách sự cố (quản lý, có filter)
const getAll = ({ status, page = 1, limit = 10 } = {}) => {
  const offset = (page - 1) * limit;
  let query = `
    SELECT ir.*, u.full_name as reporter_name, s.student_code,
           r.room_number, b.name as building_name
    FROM incident_reports ir
    JOIN students s ON ir.reporter_id = s.student_id
    JOIN users u ON s.user_id = u.user_id
    LEFT JOIN rooms r ON ir.room_id = r.room_id
    LEFT JOIN buildings b ON r.building_id = b.building_id
    WHERE 1=1
  `;
  const params = [];
  if (status) { query += ' AND ir.status = ?'; params.push(status); }

  const total = db.prepare(`SELECT COUNT(*) as count FROM (${query})`).get(...params).count;
  query += ' ORDER BY ir.created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  return { data: db.prepare(query).all(...params), total, page: Number(page), limit: Number(limit) };
};

// Sự cố của sinh viên
const getMy = (userId) => {
  const student = db.prepare('SELECT student_id FROM students WHERE user_id = ?').get(userId);
  if (!student) throw { status: 404, message: 'Không tìm thấy sinh viên.' };

  return db.prepare(`
    SELECT ir.*, r.room_number, b.name as building_name
    FROM incident_reports ir
    LEFT JOIN rooms r ON ir.room_id = r.room_id
    LEFT JOIN buildings b ON r.building_id = b.building_id
    WHERE ir.reporter_id = ? ORDER BY ir.created_at DESC
  `).all(student.student_id);
};

// Chi tiết sự cố
const getById = (reportId) => {
  const report = db.prepare(`
    SELECT ir.*, u.full_name as reporter_name, s.student_code, r.room_number, b.name as building_name
    FROM incident_reports ir
    JOIN students s ON ir.reporter_id = s.student_id
    JOIN users u ON s.user_id = u.user_id
    LEFT JOIN rooms r ON ir.room_id = r.room_id
    LEFT JOIN buildings b ON r.building_id = b.building_id
    WHERE ir.report_id = ?
  `).get(reportId);

  if (!report) throw { status: 404, message: 'Không tìm thấy sự cố.' };
  return report;
};

// Sinh viên báo cáo sự cố
const create = (userId, data) => {
  const student = db.prepare('SELECT student_id FROM students WHERE user_id = ?').get(userId);
  if (!student) throw { status: 404, message: 'Không tìm thấy sinh viên.' };

  const { room_id, title, description, image_url } = data;
  if (!title) throw { status: 400, message: 'Vui lòng nhập tiêu đề sự cố.' };

  const result = db.prepare(`
    INSERT INTO incident_reports (room_id, reporter_id, title, description, image_url)
    VALUES (?, ?, ?, ?, ?)
  `).run(room_id || null, student.student_id, title, description || null, image_url || null);

  const managers = db.prepare("SELECT user_id FROM users WHERE user_type = 'manager' AND is_active = 1").all();
  managers.forEach((manager) => notificationService.create({
    user_id: manager.user_id,
    title: 'Có báo cáo sự cố mới',
    content: title,
    type: 'incident',
    link: '/admin/incidents',
  }));

  return getById(result.lastInsertRowid);
};

// Quản lý cập nhật trạng thái sự cố
const updateStatus = (reportId, userId, { status, manager_note, cost }) => {
  const manager = db.prepare('SELECT manager_id FROM managers WHERE user_id = ?').get(userId);

  const validStatuses = ['new', 'processing', 'resolved'];
  if (!validStatuses.includes(status)) throw { status: 400, message: 'Trạng thái không hợp lệ.' };

  // sql.js không chấp nhận undefined – phải dùng null
  const safeNote = manager_note ?? null;
  const safeCost = (cost !== undefined && cost !== null) ? Number(cost) : null;
  const managerId = manager ? manager.manager_id : null;

  db.prepare(`
    UPDATE incident_reports
    SET status = ?, manager_note = COALESCE(?, manager_note),
        cost = COALESCE(?, cost),
        handle_id = COALESCE(?, handle_id),
        resolved_at = CASE WHEN ? = 'resolved' THEN datetime('now','localtime') ELSE resolved_at END
    WHERE report_id = ?
  `).run(status, safeNote, safeCost, managerId, status, reportId);

  const report = getById(reportId);
  notificationService.createForStudent(report.reporter_id, {
    title: 'Sự cố đã được cập nhật',
    content: `${report.title}: ${status === 'resolved' ? 'Đã xử lý' : status === 'processing' ? 'Đang xử lý' : 'Chờ xử lý'}`,
    type: 'incident',
    link: '/student/issues',
  });

  return report;
};

module.exports = { getAll, getMy, getById, create, updateStatus };
