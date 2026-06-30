const contractService = require('../services/contract.service');

const getAll = (req, res, next) => {
  try {
    const result = contractService.getAll(req.query);
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

const getMy = (req, res, next) => {
  try {
    const data = contractService.getMy(req.user.user_id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

const getById = (req, res, next) => {
  try {
    const data = contractService.getById(Number(req.params.id));
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

module.exports = { getAll, getMy, getById };
