const billService = require('../services/bill.service');

const getAll = (req, res, next) => {
  try {
    const result = billService.getAll(req.query);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

const getMy = (req, res, next) => {
  try {
    const data = billService.getMy(req.user.user_id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

const getById = (req, res, next) => {
  try {
    const data = billService.getById(Number(req.params.id));
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

const createUtilityBill = (req, res, next) => {
  try {
    const data = billService.createUtilityBill(req.user.user_id, req.body);
    res.status(201).json({ success: true, message: 'Tạo hóa đơn thành công.', data });
  } catch (err) { next(err); }
};

const update = (req, res, next) => {
  try {
    const data = billService.update(Number(req.params.id), req.body);
    res.json({ success: true, message: 'Cập nhật hóa đơn thành công.', data });
  } catch (err) { next(err); }
};

const pay = (req, res, next) => {
  try {
    const data = billService.pay(Number(req.params.id), req.user.user_id, req.body.payment_method);
    res.json({ success: true, message: 'Thanh toán thành công.', data });
  } catch (err) { next(err); }
};

module.exports = { getAll, getMy, getById, createUtilityBill, update, pay };
