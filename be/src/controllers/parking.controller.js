const svc = require("../services/parking.service");

const wrap = (fn) => async (req, res) => {
  try { res.json({ success: true, data: await fn(req, res) }); }
  catch (e) { res.status(400).json({ success: false, message: e.message }); }
};

exports.getMyParking    = wrap((req) => svc.getMyParking(req.user.user_id));
exports.registerParking = wrap((req) => svc.registerParking(req.user.user_id, req.body));
exports.extendParking   = wrap((req) => svc.extendParking(req.user.user_id, req.params.id, req.body));
exports.cancelParking   = wrap((req) => svc.cancelParking(req.user.user_id, req.params.id));
exports.getAllParkings   = wrap((req) => svc.getAllParkings({ status: req.query.status }));
exports.approveParking  = wrap((req) => svc.approveParking(req.user.user_id, req.params.id, req.body));
exports.rejectParking   = wrap((req) => svc.rejectParking(req.user.user_id, req.params.id, req.body));
exports.getParkingLogs  = wrap((req) => svc.getParkingLogs({ parking_id: req.query.parking_id }));
exports.logAction       = wrap((req) => svc.logParkingAction(req.params.id, req.body));
