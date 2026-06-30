const waitlistService = require('../services/waitlist.service');

const getAll = (req, res, next) => {
  try {
    const result = waitlistService.getAll(req.query);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

const getMy = (req, res, next) => {
  try {
    const data = waitlistService.getMy(req.user.user_id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

const getById = (req, res, next) => {
  try {
    const data = waitlistService.getDetail(Number(req.params.id));
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

const registerRoom = (req, res, next) => {
  try {
    const data = waitlistService.registerRoom(req.user.user_id, req.body);
    res.status(201).json({ success: true, message: 'Đã gửi đơn đăng ký phòng. Vui lòng chờ duyệt.', data });
  } catch (err) { next(err); }
};

const changeRoom = (req, res, next) => {
  try {
    const data = waitlistService.changeRoom(req.user.user_id, req.body);
    res.status(201).json({ success: true, message: 'Đã gửi đơn chuyển phòng. Vui lòng chờ duyệt.', data });
  } catch (err) { next(err); }
};

const leaveRoom = (req, res, next) => {
  try {
    const data = waitlistService.leaveRoom(req.user.user_id, req.body);
    res.status(201).json({ success: true, message: 'Đã gửi đơn trả phòng. Vui lòng chờ duyệt.', data });
  } catch (err) { next(err); }
};

const extendContract = (req, res, next) => {
  try {
    const data = waitlistService.extendContract(req.user.user_id, req.body);
    res.status(201).json({ success: true, message: 'Đã gửi đơn gia hạn. Vui lòng chờ duyệt.', data });
  } catch (err) { next(err); }
};

const approve = (req, res, next) => {
  try {
    const data = waitlistService.approve(Number(req.params.id), req.body.note);
    res.json({ success: true, message: 'Đã duyệt đơn thành công.', data });
  } catch (err) { next(err); }
};

const bulkApprove = (req, res, next) => {
  try {
    const { ids, note } = req.body;
    if (!Array.isArray(ids) || ids.length === 0)
      throw { status: 400, message: 'Vui lòng chọn ít nhất một đơn để duyệt.' };

    const results = { success: [], failed: [] };
    ids.forEach((id) => {
      try {
        waitlistService.approve(Number(id), note || 'Duyệt hàng loạt');
        results.success.push(id);
      } catch (err) {
        results.failed.push({ id, reason: err.message || 'Lỗi không xác định' });
      }
    });

    res.json({
      success: true,
      message: `Đã duyệt ${results.success.length}/${ids.length} đơn.`,
      data: results,
    });
  } catch (err) { next(err); }
};

const reject = (req, res, next) => {
  try {
    const data = waitlistService.reject(Number(req.params.id), req.body.note);
    res.json({ success: true, message: 'Đã từ chối đơn.', data });
  } catch (err) { next(err); }
};

const cancel = (req, res, next) => {
  try {
    const data = waitlistService.cancel(Number(req.params.id), req.user.user_id);
    res.json({ success: true, ...data });
  } catch (err) { next(err); }
};

module.exports = { getAll, getMy, getById, registerRoom, changeRoom, leaveRoom, extendContract, approve, bulkApprove, reject, cancel };
