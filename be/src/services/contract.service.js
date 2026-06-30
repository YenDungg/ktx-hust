const db = require('../config/database');

// Lấy tất cả hợp đồng (quản lý)
const getAll = ({ status, student_id, page = 1, limit = 10 } = {}) => {
  const offset = (page - 1) * limit;
  let query = `
    SELECT c.*, u.full_name as student_name, s.student_code,
           r.room_number, b.name as building_name
    FROM contracts c
    JOIN students s ON c.student_id = s.student_id
    JOIN users u ON s.user_id = u.user_id
    JOIN rooms r ON c.room_id = r.room_id
    JOIN buildings b ON r.building_id = b.building_id
    WHERE 1=1
  `;
  const params = [];
  if (status) { query += ' AND c.status = ?'; params.push(status); }
  if (student_id) { query += ' AND c.student_id = ?'; params.push(student_id); }

  const total = db.prepare(`SELECT COUNT(*) as count FROM (${query})`).get(...params).count;

  query += ' ORDER BY c.contract_id DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  return { data: db.prepare(query).all(...params), total, page: Number(page), limit: Number(limit) };
};

// Hợp đồng của sinh viên đang đăng nhập
const getMy = (userId) => {
  const student = db.prepare('SELECT student_id FROM students WHERE user_id = ?').get(userId);
  if (!student) throw { status: 404, message: 'Không tìm thấy hồ sơ sinh viên.' };

  return db.prepare(`
    SELECT c.*, r.room_number, b.name as building_name, r.price, r.kind_of_room
    FROM contracts c
    JOIN rooms r ON c.room_id = r.room_id
    JOIN buildings b ON r.building_id = b.building_id
    WHERE c.student_id = ?
    ORDER BY c.contract_id DESC
  `).all(student.student_id);
};

// Chi tiết hợp đồng
const getById = (contractId) => {
  const contract = db.prepare(`
    SELECT c.*, u.full_name as student_name, s.student_code,
           r.room_number, r.price, r.kind_of_room, b.name as building_name
    FROM contracts c
    JOIN students s ON c.student_id = s.student_id
    JOIN users u ON s.user_id = u.user_id
    JOIN rooms r ON c.room_id = r.room_id
    JOIN buildings b ON r.building_id = b.building_id
    WHERE c.contract_id = ?
  `).get(contractId);

  if (!contract) throw { status: 404, message: 'Không tìm thấy hợp đồng.' };
  return contract;
};

module.exports = { getAll, getMy, getById };
