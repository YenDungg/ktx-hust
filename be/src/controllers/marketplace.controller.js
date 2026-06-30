const svc = require("../services/marketplace.service");

const wrap = (fn) => async (req, res) => {
  try { res.json({ success: true, data: await fn(req, res) }); }
  catch (e) { res.status(400).json({ success: false, message: e.message }); }
};

exports.getApprovedItems  = wrap((req) => svc.getApprovedItems(req.query));
exports.getItemDetail     = wrap((req) => svc.getItemDetail(req.user.user_id, req.params.id));
exports.getMyItems        = wrap((req) => svc.getMyItems(req.user.user_id));
exports.createItem        = wrap((req) => svc.createItem(req.user.user_id, req.body));
exports.updateItem        = wrap((req) => svc.updateItem(req.user.user_id, req.params.id, req.body));
exports.deleteItem        = wrap((req) => svc.deleteItem(req.user.user_id, req.params.id));
exports.expressInterest   = wrap((req) => svc.expressInterest(req.user.user_id, req.params.id, req.body));
exports.getItemInterests  = wrap((req) => svc.getItemInterests(req.user.user_id, req.params.id));
exports.confirmSale       = wrap((req) => svc.confirmSale(req.user.user_id, req.params.id, req.body));
exports.getAllItems        = wrap((req) => svc.getAllItems({ status: req.query.status }));
exports.approveItem       = wrap((req) => svc.approveItem(req.user.user_id, req.params.id));
exports.rejectItem        = wrap((req) => svc.rejectItem(req.user.user_id, req.params.id, req.body));
exports.hideItem          = wrap((req) => svc.hideItem(req.user.user_id, req.params.id));
