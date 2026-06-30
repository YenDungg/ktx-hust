const svc = require("../services/card.service");

const wrap = (fn) => async (req, res) => {
  try { res.json({ success: true, data: await fn(req, res) }); }
  catch (e) { res.status(400).json({ success: false, message: e.message }); }
};

exports.getMyCard    = wrap((req) => svc.getMyCard(req.user.user_id));
exports.getMyRequests = wrap((req) => svc.getMyRequests(req.user.user_id));
exports.requestReissue = wrap((req) => svc.requestReissue(req.user.user_id, req.body));
exports.getAllRequests  = wrap((req) => svc.getAllRequests({ status: req.query.status }));
exports.approveRequest = wrap((req) => svc.approveRequest(req.user.user_id, req.params.id, req.body));
exports.rejectRequest  = wrap((req) => svc.rejectRequest(req.user.user_id, req.params.id, req.body));
exports.issueCard      = wrap((req) => svc.issueCardAfterPayment(req.user.user_id, req.params.id));
