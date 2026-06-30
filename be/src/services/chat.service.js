const db = require('../config/database');
const notificationService = require('./notification.service');

const GLOBAL_CHANNEL_NAME = 'Kênh chung KTX';

const ensureGlobalChannel = () => {
  let channel = db.prepare('SELECT channel_id FROM chat_channels WHERE name = ?').get(GLOBAL_CHANNEL_NAME);

  if (!channel) {
    const result = db.prepare(`
      INSERT INTO chat_channels (name, type) VALUES (?, 'general')
    `).run(GLOBAL_CHANNEL_NAME);
    channel = { channel_id: result.lastInsertRowid };
  }

  return channel.channel_id;
};

const ensureGlobalChannelForUser = (userId) => {
  const channelId = ensureGlobalChannel();
  const member = db.prepare('SELECT cm_id FROM channel_members WHERE channel_id = ? AND user_id = ?').get(channelId, userId);

  if (!member) {
    db.prepare('INSERT OR IGNORE INTO channel_members (channel_id, user_id) VALUES (?, ?)').run(channelId, userId);
  }

  return channelId;
};

const syncGlobalChannelMembers = () => {
  const channelId = ensureGlobalChannel();
  const currentMembers = new Set(
    db.prepare('SELECT user_id FROM channel_members WHERE channel_id = ?').all(channelId)
      .map((member) => member.user_id)
  );
  const users = db.prepare('SELECT user_id FROM users WHERE is_active = 1').all();
  const insertMember = db.prepare('INSERT OR IGNORE INTO channel_members (channel_id, user_id) VALUES (?, ?)');

  users.forEach((user) => {
    if (!currentMembers.has(user.user_id)) {
      insertMember.run(channelId, user.user_id);
    }
  });

  return channelId;
};

// Lấy kênh chat mà user hiện tại là thành viên
const getMyChannels = (userId) => {
  syncGlobalChannelMembers();

  return db.prepare(`
    SELECT cc.*, cm.joined_at,
           (SELECT COUNT(*) FROM channel_members members WHERE members.channel_id = cc.channel_id) as member_count,
           (SELECT COUNT(*) FROM messages m WHERE m.channel_id = cc.channel_id AND m.is_deleted = 0) as message_count,
           (SELECT m.content FROM messages m WHERE m.channel_id = cc.channel_id AND m.is_deleted = 0 ORDER BY m.sent_at DESC LIMIT 1) as last_message,
           (SELECT m.sent_at FROM messages m WHERE m.channel_id = cc.channel_id AND m.is_deleted = 0 ORDER BY m.sent_at DESC LIMIT 1) as last_sent_at
    FROM chat_channels cc
    JOIN channel_members cm ON cc.channel_id = cm.channel_id
    WHERE cm.user_id = ?
    ORDER BY
      CASE WHEN cc.name = ? THEN 0 ELSE 1 END,
      COALESCE(last_sent_at, cc.created_at) DESC
  `).all(userId, GLOBAL_CHANNEL_NAME);
};

// Lấy lịch sử tin nhắn của kênh
const getMessages = (channelId, userId, { page = 1, limit = 50 } = {}) => {
  ensureGlobalChannelForUser(userId);

  // Kiểm tra user có phải thành viên không
  const member = db.prepare('SELECT * FROM channel_members WHERE channel_id = ? AND user_id = ?').get(channelId, userId);
  if (!member) throw { status: 403, message: 'Bạn không phải thành viên của kênh này.' };

  const offset = (page - 1) * limit;
  return db.prepare(`
    SELECT m.*, u.full_name as sender_name, u.avatar as sender_avatar, u.user_type as sender_type
    FROM messages m
    JOIN users u ON m.sender_id = u.user_id
    WHERE m.channel_id = ? AND m.is_deleted = 0
    ORDER BY m.sent_at ASC
    LIMIT ? OFFSET ?
  `).all(channelId, limit, offset);
};

// Gửi tin nhắn (dùng cả cho REST và Socket.io)
const sendMessage = (channelId, senderId, { content, message_type, attachment_url }) => {
  ensureGlobalChannelForUser(senderId);

  // Kiểm tra thành viên
  const member = db.prepare('SELECT * FROM channel_members WHERE channel_id = ? AND user_id = ?').get(channelId, senderId);
  if (!member) throw { status: 403, message: 'Bạn không phải thành viên của kênh này.' };

  if (!content && !attachment_url) throw { status: 400, message: 'Nội dung tin nhắn không được để trống.' };

  const result = db.prepare(`
    INSERT INTO messages (channel_id, sender_id, content, message_type, attachment_url)
    VALUES (?, ?, ?, ?, ?)
  `).run(channelId, senderId, content || '', message_type || 'text', attachment_url || null);

  const message = db.prepare(`
    SELECT m.*, u.full_name as sender_name, u.avatar as sender_avatar, u.user_type as sender_type
    FROM messages m JOIN users u ON m.sender_id = u.user_id WHERE m.message_id = ?
  `).get(result.lastInsertRowid);

  return message;
};

// Quản lý tạo kênh chat mới
const createChannel = (data) => {
  const { name, type, related_id } = data;

  const exist = db.prepare('SELECT channel_id FROM chat_channels WHERE name = ?').get(name);
  if (exist) throw { status: 409, message: 'Tên kênh đã tồn tại.' };

  const result = db.prepare(`
    INSERT INTO chat_channels (name, type, related_id) VALUES (?, ?, ?)
  `).run(name, type || 'general', related_id || null);

  // Thêm tất cả quản lý vào kênh mới
  const managers = db.prepare("SELECT user_id FROM users WHERE user_type = 'manager'").all();
  const insertMember = db.prepare('INSERT OR IGNORE INTO channel_members (channel_id, user_id) VALUES (?, ?)');
  managers.forEach(m => insertMember.run(result.lastInsertRowid, m.user_id));

  return db.prepare('SELECT * FROM chat_channels WHERE channel_id = ?').get(result.lastInsertRowid);
};

// Quản lý xóa kênh chat
const deleteChannel = (channelId) => {
  const channel = db.prepare('SELECT * FROM chat_channels WHERE channel_id = ?').get(channelId);
  if (!channel) throw { status: 404, message: 'Không tìm thấy kênh chat.' };

  db.prepare('DELETE FROM chat_channels WHERE channel_id = ?').run(channelId);
  return { message: 'Đã xóa kênh chat.' };
};

// Quản lý xóa tin nhắn vi phạm
const deleteMessage = (messageId) => {
  const msg = db.prepare('SELECT * FROM messages WHERE message_id = ?').get(messageId);
  if (!msg) throw { status: 404, message: 'Không tìm thấy tin nhắn.' };

  db.prepare("UPDATE messages SET is_deleted = 1, content = '[Tin nhắn đã bị gỡ bởi quản trị viên]' WHERE message_id = ?").run(messageId);
  notificationService.create({
    user_id: msg.sender_id,
    title: 'Tin nhắn của bạn đã bị gỡ',
    content: 'Một tin nhắn của bạn vi phạm quy định cộng đồng và đã bị quản lý gỡ.',
    type: 'chat',
    link: '/student/chat',
  });
  return { message: 'Đã xóa tin nhắn.' };
};

const reportMessage = (messageId, reporterId, reason) => {
  const msg = db.prepare('SELECT * FROM messages WHERE message_id = ? AND is_deleted = 0').get(messageId);
  if (!msg) throw { status: 404, message: 'Không tìm thấy tin nhắn.' };

  const member = db.prepare('SELECT cm_id FROM channel_members WHERE channel_id = ? AND user_id = ?').get(msg.channel_id, reporterId);
  if (!member) throw { status: 403, message: 'Bạn không phải thành viên của kênh này.' };

  const result = db.prepare(`
    INSERT INTO message_reports (message_id, reporter_id, reason)
    VALUES (?, ?, ?)
  `).run(messageId, reporterId, reason || null);

  db.prepare('UPDATE messages SET is_flagged = 1 WHERE message_id = ?').run(messageId);

  const managers = db.prepare("SELECT user_id FROM users WHERE user_type = 'manager' AND is_active = 1").all();
  managers.forEach((manager) => notificationService.create({
    user_id: manager.user_id,
    title: 'Có báo cáo tin nhắn vi phạm',
    content: reason || 'Một tin nhắn đã bị báo cáo.',
    type: 'chat',
    link: '/admin/chat',
  }));

  return db.prepare(`
    SELECT mr.*, m.content, u.full_name as reporter_name
    FROM message_reports mr
    JOIN messages m ON mr.message_id = m.message_id
    JOIN users u ON mr.reporter_id = u.user_id
    WHERE mr.mreport_id = ?
  `).get(result.lastInsertRowid);
};

const getMessageReports = ({ status = 'pending', page = 1, limit = 50 } = {}) => {
  const offset = (page - 1) * limit;
  let query = `
    SELECT mr.*, m.content, m.channel_id, cc.name as channel_name,
           reporter.full_name as reporter_name,
           sender.full_name as sender_name
    FROM message_reports mr
    JOIN messages m ON mr.message_id = m.message_id
    JOIN chat_channels cc ON m.channel_id = cc.channel_id
    JOIN users reporter ON mr.reporter_id = reporter.user_id
    JOIN users sender ON m.sender_id = sender.user_id
    WHERE 1=1
  `;
  const params = [];
  if (status) { query += ' AND mr.status = ?'; params.push(status); }
  query += ' ORDER BY mr.created_at DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), (Number(page) - 1) * Number(limit) || offset);
  return db.prepare(query).all(...params);
};

const resolveMessageReport = (reportId) => {
  const report = db.prepare('SELECT * FROM message_reports WHERE mreport_id = ?').get(reportId);
  if (!report) throw { status: 404, message: 'Không tìm thấy báo cáo.' };
  db.prepare("UPDATE message_reports SET status = 'resolved' WHERE mreport_id = ?").run(reportId);
  return { message: 'Đã xử lý báo cáo.' };
};

// Thêm user vào kênh (khi duyệt đăng ký phòng, hệ thống tự gọi)
const addMemberToChannel = (channelId, userId) => {
  db.prepare('INSERT OR IGNORE INTO channel_members (channel_id, user_id) VALUES (?, ?)').run(channelId, userId);
};

module.exports = {
  getMyChannels,
  getMessages,
  sendMessage,
  createChannel,
  deleteChannel,
  deleteMessage,
  reportMessage,
  getMessageReports,
  resolveMessageReport,
  addMemberToChannel,
};
