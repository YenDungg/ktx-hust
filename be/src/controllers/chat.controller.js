const chatService = require('../services/chat.service');

const getMyChannels = (req, res, next) => {
  try { res.json({ success: true, data: chatService.getMyChannels(req.user.user_id) }); } catch (err) { next(err); }
};

const getMessages = (req, res, next) => {
  try {
    const data = chatService.getMessages(Number(req.params.id), req.user.user_id, req.query);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

const sendMessage = (req, res, next) => {
  try {
    const data = chatService.sendMessage(Number(req.params.id), req.user.user_id, req.body);
    res.status(201).json({ success: true, data });
  } catch (err) { next(err); }
};

const createChannel = (req, res, next) => {
  try {
    const data = chatService.createChannel(req.body);
    res.status(201).json({ success: true, message: 'Tạo kênh thành công.', data });
  } catch (err) { next(err); }
};

const deleteChannel = (req, res, next) => {
  try {
    const data = chatService.deleteChannel(Number(req.params.id));
    res.json({ success: true, ...data });
  } catch (err) { next(err); }
};

const deleteMessage = (req, res, next) => {
  try {
    const data = chatService.deleteMessage(Number(req.params.msgId));
    res.json({ success: true, ...data });
  } catch (err) { next(err); }
};

const reportMessage = (req, res, next) => {
  try {
    const data = chatService.reportMessage(Number(req.params.msgId), req.user.user_id, req.body.reason);
    res.status(201).json({ success: true, message: 'Đã báo cáo tin nhắn.', data });
  } catch (err) { next(err); }
};

const getMessageReports = (req, res, next) => {
  try {
    const data = chatService.getMessageReports(req.query);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

const resolveMessageReport = (req, res, next) => {
  try {
    const data = chatService.resolveMessageReport(Number(req.params.id));
    res.json({ success: true, ...data });
  } catch (err) { next(err); }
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
};
