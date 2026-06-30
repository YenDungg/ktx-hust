const db = require('../config/database');

const create = ({ user_id, title, content, type = 'system', link = null }) => {
  if (!user_id || !title) return null;

  const result = db.prepare(`
    INSERT INTO notifications (user_id, title, content, type, link)
    VALUES (?, ?, ?, ?, ?)
  `).run(user_id, title, content || null, type, link);

  return db.prepare('SELECT * FROM notifications WHERE notification_id = ?').get(result.lastInsertRowid);
};

const createForStudent = (studentId, payload) => {
  const student = db.prepare('SELECT user_id FROM students WHERE student_id = ?').get(studentId);
  if (!student) return null;
  return create({ user_id: student.user_id, ...payload });
};

const getMy = (userId, { limit = 50, unread } = {}) => {
  let query = `
    SELECT *
    FROM notifications
    WHERE user_id = ?
  `;
  const params = [userId];

  if (String(unread) === '1' || String(unread) === 'true') {
    query += ' AND read_at IS NULL';
  }

  query += ' ORDER BY created_at DESC LIMIT ?';
  params.push(Number(limit) || 50);

  return db.prepare(query).all(...params);
};

const getUnreadCount = (userId) =>
  db.prepare('SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND read_at IS NULL')
    .get(userId).count;

const markRead = (userId, notificationId) => {
  const result = db.prepare(`
    UPDATE notifications
    SET read_at = COALESCE(read_at, datetime('now', 'localtime'))
    WHERE notification_id = ? AND user_id = ?
  `).run(notificationId, userId);

  if (!result.changes) throw { status: 404, message: 'Không tìm thấy thông báo.' };
  return db.prepare('SELECT * FROM notifications WHERE notification_id = ?').get(notificationId);
};

const markAllRead = (userId) => {
  const result = db.prepare(`
    UPDATE notifications
    SET read_at = COALESCE(read_at, datetime('now', 'localtime'))
    WHERE user_id = ? AND read_at IS NULL
  `).run(userId);

  return { updated: result.changes };
};

module.exports = { create, createForStudent, getMy, getUnreadCount, markRead, markAllRead };
