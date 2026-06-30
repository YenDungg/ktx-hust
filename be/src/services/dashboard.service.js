const db = require('../config/database');

// Thống kê tổng quan cho Dashboard
const getStats = () => {
  const totalRooms = db.prepare("SELECT COUNT(*) as count FROM rooms").get().count;
  const availableRooms = db.prepare("SELECT COUNT(*) as count FROM rooms WHERE status = 'available'").get().count;
  const fullRooms = db.prepare("SELECT COUNT(*) as count FROM rooms WHERE status = 'full'").get().count;
  const maintenanceRooms = db.prepare("SELECT COUNT(*) as count FROM rooms WHERE status = 'maintenance'").get().count;

  const totalStudents = db.prepare("SELECT COUNT(*) as count FROM students").get().count;
  const activeContracts = db.prepare("SELECT COUNT(*) as count FROM contracts WHERE status = 'active'").get().count;
  const totalOccupancy = db.prepare("SELECT SUM(current_occupancy) as total FROM rooms").get().total || 0;

  const pendingRequests = db.prepare("SELECT COUNT(*) as count FROM waitlists WHERE status = 'pending'").get().count;
  const unpaidBills = db.prepare("SELECT COUNT(*) as count FROM bills WHERE payment_status = 'unpaid'").get().count;
  const unpaidAmount = db.prepare("SELECT SUM(total_amount) as total FROM bills WHERE payment_status = 'unpaid'").get().total || 0;

  const openIncidents = db.prepare("SELECT COUNT(*) as count FROM incident_reports WHERE status = 'new'").get().count;
  const processingIncidents = db.prepare("SELECT COUNT(*) as count FROM incident_reports WHERE status = 'processing'").get().count;

  // Hóa đơn gần nhất
  const recentBills = db.prepare(`
    SELECT b.bill_id, b.title, b.total_amount, b.payment_status, b.created_date, u.full_name
    FROM bills b JOIN students s ON b.student_id = s.student_id JOIN users u ON s.user_id = u.user_id
    ORDER BY b.created_date DESC LIMIT 5
  `).all();

  // Đơn đăng ký gần nhất
  const recentRequests = db.prepare(`
    SELECT w.waitlist_id, w.request_type, w.status, w.created_at, u.full_name, s.student_code
    FROM waitlists w JOIN students s ON w.student_id = s.student_id JOIN users u ON s.user_id = u.user_id
    ORDER BY w.created_at DESC LIMIT 5
  `).all();

  return {
    rooms: { total: totalRooms, available: availableRooms, full: fullRooms, maintenance: maintenanceRooms },
    students: { total: totalStudents, occupancy: totalOccupancy, active_contracts: activeContracts },
    requests: { pending: pendingRequests },
    bills: { unpaid_count: unpaidBills, unpaid_amount: unpaidAmount },
    incidents: { open: openIncidents, processing: processingIncidents },
    recent_bills: recentBills,
    recent_requests: recentRequests,
  };
};

module.exports = { getStats };
