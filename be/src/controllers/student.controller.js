const studentService = require('../services/student.service');

// GET /api/students  (quản lý)
const getAll = (req, res, next) => {
  try {
    const { search, page, limit } = req.query;
    const result = studentService.getAll({ search, page, limit });
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

// GET /api/students/:id  (quản lý)
const getById = (req, res, next) => {
  try {
    const data = studentService.getById(Number(req.params.id));
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

// POST /api/students  (quản lý)
const create = (req, res, next) => {
  try {
    const data = studentService.create(req.body);
    res.status(201).json({ success: true, message: 'Thêm sinh viên thành công.', data });
  } catch (err) { next(err); }
};

// PUT /api/students/:id  (quản lý)
const update = (req, res, next) => {
  try {
    const data = studentService.update(Number(req.params.id), req.body);
    res.json({ success: true, message: 'Cập nhật thành công.', data });
  } catch (err) { next(err); }
};

// GET /api/students/me/profile  (sinh viên)
const getMyProfile = (req, res, next) => {
  try {
    const data = studentService.getMyProfile(req.user.user_id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

// PUT /api/students/me/profile  (sinh viên)
const updateMyProfile = (req, res, next) => {
  try {
    const data = studentService.updateMyProfile(req.user.user_id, req.body);
    res.json({ success: true, message: 'Cập nhật hồ sơ thành công.', data });
  } catch (err) { next(err); }
};

module.exports = { getAll, getById, create, update, getMyProfile, updateMyProfile };
