const periodService = require('../services/period.service');

const getAll = (req, res, next) => {
  try { res.json({ success: true, data: periodService.getAll() }); }
  catch (err) { next(err); }
};

const getActive = (req, res, next) => {
  try { res.json({ success: true, data: periodService.getActive() }); }
  catch (err) { next(err); }
};

const getById = (req, res, next) => {
  try { res.json({ success: true, data: periodService.getById(Number(req.params.id)) }); }
  catch (err) { next(err); }
};

const create = (req, res, next) => {
  try {
    const data = periodService.create(req.body);
    res.status(201).json({ success: true, message: 'Tạo kỳ đăng ký thành công.', data });
  } catch (err) { next(err); }
};

const update = (req, res, next) => {
  try {
    const data = periodService.update(Number(req.params.id), req.body);
    res.json({ success: true, message: 'Cập nhật kỳ đăng ký thành công.', data });
  } catch (err) { next(err); }
};

// Public - không cần auth, dùng cho chatbot
const getPublicActive = (req, res, next) => {
  try { res.json({ success: true, data: periodService.getActive() }); }
  catch (err) { next(err); }
};

module.exports = { getAll, getActive, getById, create, update, getPublicActive };
