const db = require('../config/database');

// Lấy tất cả kỳ đăng ký
const getAll = () => {
  return db.prepare('SELECT * FROM registration_periods ORDER BY period_id DESC').all();
};

// Lấy kỳ đang active
const getActive = () => {
  return db.prepare('SELECT * FROM registration_periods WHERE is_active = 1 LIMIT 1').get();
};

// Lấy chi tiết kỳ
const getById = (periodId) => {
  const period = db.prepare('SELECT * FROM registration_periods WHERE period_id = ?').get(periodId);
  if (!period) throw { status: 404, message: 'Không tìm thấy kỳ đăng ký.' };
  return period;
};

// Tạo kỳ đăng ký mới
const create = (data) => {
  const { name, started_date, end_date, open_date, close_date } = data;

  const result = db.prepare(`
    INSERT INTO registration_periods (name, started_date, end_date, open_date, close_date, is_active)
    VALUES (?, ?, ?, ?, ?, 0)
  `).run(name, started_date, end_date, open_date, close_date);

  return getById(result.lastInsertRowid);
};

// Cập nhật kỳ đăng ký
const update = (periodId, data) => {
  getById(periodId); // Kiểm tra tồn tại
  const { name, started_date, end_date, open_date, close_date, is_active } = data;

  db.prepare(`
    UPDATE registration_periods
    SET name = COALESCE(?, name),
        started_date = COALESCE(?, started_date),
        end_date = COALESCE(?, end_date),
        open_date = COALESCE(?, open_date),
        close_date = COALESCE(?, close_date),
        is_active = COALESCE(?, is_active)
    WHERE period_id = ?
  `).run(name, started_date, end_date, open_date, close_date, is_active, periodId);

  return getById(periodId);
};

module.exports = { getAll, getActive, getById, create, update };
