const assetService = require('../services/asset.service');

// ────── Asset Types ──────────────────────────────────────────────────────────
const getAllTypes = (req, res, next) => {
  try {
    const data = assetService.getAllTypes(req.query.search, req.query.scope);
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

const createType = (req, res, next) => {
  try {
    const data = assetService.createType(req.body);
    res.status(201).json({ success: true, message: 'Thêm loại tài sản thành công.', data });
  } catch (err) { next(err); }
};

const updateType = (req, res, next) => {
  try {
    const data = assetService.updateType(Number(req.params.id), req.body);
    res.json({ success: true, message: 'Cập nhật thành công.', data });
  } catch (err) { next(err); }
};

const deleteType = (req, res, next) => {
  try {
    const data = assetService.deleteType(Number(req.params.id));
    res.json({ success: true, ...data });
  } catch (err) { next(err); }
};

// ────── Room Assets (đồ chung) ───────────────────────────────────────────────
const getRoomAssets = (req, res, next) => {
  try {
    res.json({ success: true, data: assetService.getRoomAssets(Number(req.params.roomId)) });
  } catch (err) { next(err); }
};

const assignAsset = (req, res, next) => {
  try {
    const data = assetService.assignAsset(Number(req.params.roomId), req.body);
    res.status(201).json({ success: true, message: 'Gán tài sản cho phòng thành công.', data });
  } catch (err) { next(err); }
};

const updateRoomAsset = (req, res, next) => {
  try {
    const data = assetService.updateRoomAsset(Number(req.params.assetId), req.body);
    res.json({ success: true, message: 'Cập nhật tài sản phòng thành công.', data });
  } catch (err) { next(err); }
};

const deleteRoomAsset = (req, res, next) => {
  try {
    const data = assetService.deleteRoomAsset(Number(req.params.assetId));
    res.json({ success: true, ...data });
  } catch (err) { next(err); }
};

// ────── Personal Assets (đồ cá nhân) ─────────────────────────────────────────
const getStudentPersonalAssets = (req, res, next) => {
  try {
    const studentId = Number(req.params.studentId);
    res.json({ success: true, data: assetService.getStudentPersonalAssets(studentId) });
  } catch (err) { next(err); }
};

const getRoomPersonalAssets = (req, res, next) => {
  try {
    res.json({ success: true, data: assetService.getRoomPersonalAssets(Number(req.params.roomId)) });
  } catch (err) { next(err); }
};

const getRoomPersonalInventory = (req, res, next) => {
  try {
    res.json({ success: true, data: assetService.getRoomPersonalInventory(Number(req.params.roomId)) });
  } catch (err) { next(err); }
};

const getPersonalUnitHistory = (req, res, next) => {
  try {
    res.json({ success: true, data: assetService.getPersonalUnitHistory(Number(req.params.assetUnitId)) });
  } catch (err) { next(err); }
};

const allocatePersonalUnits = (req, res, next) => {
  try {
    const data = assetService.allocatePersonalUnits(Number(req.params.roomId), req.body);
    res.status(201).json({ success: true, message: 'Da cap vat tu ca nhan vao phong.', data });
  } catch (err) { next(err); }
};

const assignPersonalUnit = (req, res, next) => {
  try {
    const data = assetService.assignPersonalUnit(Number(req.params.assetUnitId), req.body);
    res.status(201).json({ success: true, message: 'Da ban giao vat tu ca nhan.', data });
  } catch (err) { next(err); }
};

const updatePersonalAsset = (req, res, next) => {
  try {
    const data = assetService.updatePersonalAsset(Number(req.params.personalAssetId), req.body);
    res.json({ success: true, message: 'Cập nhật vật tư cá nhân thành công.', data });
  } catch (err) { next(err); }
};

const returnPersonalAsset = (req, res, next) => {
  try {
    const data = assetService.returnPersonalAsset(Number(req.params.personalAssetId), req.body);
    res.json({ success: true, ...data });
  } catch (err) { next(err); }
};

const repairPersonalUnit = (req, res, next) => {
  try {
    const data = assetService.repairPersonalUnit(Number(req.params.assetUnitId), req.body);
    res.json({ success: true, message: 'Da cap nhat sau sua chua.', data });
  } catch (err) { next(err); }
};

const retirePersonalUnit = (req, res, next) => {
  try {
    const data = assetService.retirePersonalUnit(Number(req.params.assetUnitId), req.body);
    res.json({ success: true, message: 'Da thanh ly vat tu.', data });
  } catch (err) { next(err); }
};

module.exports = {
  getAllTypes,
  createType,
  updateType,
  deleteType,
  getRoomAssets,
  assignAsset,
  updateRoomAsset,
  deleteRoomAsset,
  getStudentPersonalAssets,
  getRoomPersonalAssets,
  getRoomPersonalInventory,
  getPersonalUnitHistory,
  allocatePersonalUnits,
  assignPersonalUnit,
  updatePersonalAsset,
  returnPersonalAsset,
  repairPersonalUnit,
  retirePersonalUnit,
};
