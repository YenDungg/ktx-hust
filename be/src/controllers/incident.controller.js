const incidentService = require('../services/incident.service');

const getAll = (req, res, next) => {
  try {
    const result = incidentService.getAll(req.query);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

const getMy = (req, res, next) => {
  try {
    const data = incidentService.getMy(req.user.user_id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

const getById = (req, res, next) => {
  try {
    const data = incidentService.getById(Number(req.params.id));
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

const create = (req, res, next) => {
  try {
    const data = incidentService.create(req.user.user_id, req.body);
    res.status(201).json({ success: true, message: 'Báo cáo sự cố thành công.', data });
  } catch (err) { next(err); }
};

const updateStatus = (req, res, next) => {
  try {
    const data = incidentService.updateStatus(Number(req.params.id), req.user.user_id, req.body);
    res.json({ success: true, message: 'Cập nhật trạng thái sự cố thành công.', data });
  } catch (err) { next(err); }
};

module.exports = { getAll, getMy, getById, create, updateStatus };
