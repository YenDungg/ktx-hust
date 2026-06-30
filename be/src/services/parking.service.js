const db = require("../config/database");

const MONTHLY_FEE = 50000;

function normalizeMonths(months) {
  return Math.min(Math.max(parseInt(months, 10) || 1, 1), 12);
}

function addMonths(dateValue, months) {
  const base = dateValue ? new Date(dateValue) : new Date();
  if (Number.isNaN(base.getTime())) {
    base.setTime(Date.now());
  }
  base.setMonth(base.getMonth() + months);
  return base.toISOString().split("T")[0];
}

function monthsFromBillAmount(amount) {
  return Math.max(Math.round(Number(amount || 0) / MONTHLY_FEE), 1);
}

function getStudentId(userId) {
  const s = db.prepare("SELECT student_id FROM students WHERE user_id = ?").get(userId);
  if (!s) throw new Error("Không tìm thấy hồ sơ sinh viên");
  return s.student_id;
}

function getManagerId(userId) {
  const m = db.prepare("SELECT manager_id FROM managers WHERE user_id = ?").get(userId);
  if (!m) throw new Error("Không tìm thấy hồ sơ quản lý");
  return m.manager_id;
}

function getMyParking(userId) {
  const studentId = getStudentId(userId);
  return db.prepare(
    `SELECT pr.*, b.payment_status AS bill_payment_status, b.total_amount AS bill_amount
     FROM parking_registrations pr
     LEFT JOIN bills b ON pr.bill_id = b.bill_id
     WHERE pr.student_id = ? ORDER BY pr.created_at DESC`
  ).all(studentId);
}

function registerParking(userId, { license_plate, vehicle_type, color, brand, reason }) {
  if (!license_plate?.trim()) throw new Error("Vui lòng nhập biển số xe");
  if (!["Xe máy","Xe đạp","Xe điện"].includes(vehicle_type)) throw new Error("Loại xe không hợp lệ");
  const studentId = getStudentId(userId);
  const plate = license_plate.trim().toUpperCase();
  if (db.prepare("SELECT 1 FROM parking_registrations WHERE license_plate = ? AND status NOT IN ('rejected','cancelled')").get(plate))
    throw new Error("Biển số xe đã được đăng ký trong hệ thống");
  if (db.prepare("SELECT 1 FROM parking_registrations WHERE student_id = ? AND status IN ('pending','pending_payment','active')").get(studentId))
    throw new Error("Bạn đang có vé xe đang hoạt động hoặc chờ duyệt");
  const r = db.prepare(
    `INSERT INTO parking_registrations (student_id, license_plate, vehicle_type, color, brand, reason, monthly_fee)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(studentId, plate, vehicle_type, color||null, brand||null, reason||null, MONTHLY_FEE);
  return { parking_id: r.lastInsertRowid };
}

function extendParking(userId, parkingId, { months = 1 }) {
  const studentId = getStudentId(userId);
  const parking = db.prepare("SELECT * FROM parking_registrations WHERE parking_id = ? AND student_id = ?").get(parkingId, studentId);
  if (!parking) throw new Error("Không tìm thấy vé xe");
  if (parking.status !== "active") throw new Error("Chỉ gia hạn được vé đang hoạt động");
  if (parking.bill_id) {
    const linkedBill = db.prepare("SELECT payment_status FROM bills WHERE bill_id = ? AND type = 'parking'").get(parking.bill_id);
    if (linkedBill?.payment_status === "unpaid") {
      throw new Error("Bạn đang có hóa đơn gửi xe chưa thanh toán");
    }
  }
  const n = normalizeMonths(months);
  const totalFee = MONTHLY_FEE * n;
  const bill = db.prepare(
    `INSERT INTO bills (student_id, title, type, total_amount, deadline_date)
     VALUES (?, ?, 'parking', ?, date('now','+7 days','localtime'))`
  ).run(studentId, `Phí gửi xe ${n} tháng – ${parking.license_plate}`, totalFee);
  db.prepare("UPDATE parking_registrations SET bill_id = ? WHERE parking_id = ?")
    .run(bill.lastInsertRowid, parkingId);
  return { bill_id: bill.lastInsertRowid, total_fee: totalFee };
}

function cancelParking(userId, parkingId) {
  const studentId = getStudentId(userId);
  const parking = db.prepare("SELECT * FROM parking_registrations WHERE parking_id = ? AND student_id = ?").get(parkingId, studentId);
  if (!parking) throw new Error("Không tìm thấy vé xe");
  if (!["pending","pending_payment","active"].includes(parking.status)) throw new Error("Không thể hủy vé này");
  db.transaction(() => {
    if (parking.bill_id) {
      db.prepare("DELETE FROM bills WHERE bill_id = ? AND type = 'parking' AND payment_status = 'unpaid'").run(parking.bill_id);
    }
    db.prepare("UPDATE parking_registrations SET status = 'cancelled' WHERE parking_id = ?").run(parkingId);
  })();
  return { success: true };
}

function getAllParkings({ status } = {}) {
  let q = `SELECT pr.*, u.full_name, s.student_code,
           b.payment_status AS bill_payment_status, b.total_amount AS bill_amount
           FROM parking_registrations pr
           JOIN students s ON pr.student_id = s.student_id
           JOIN users u ON s.user_id = u.user_id
           LEFT JOIN bills b ON pr.bill_id = b.bill_id`;
  const params = [];
  if (status) { q += " WHERE pr.status = ?"; params.push(status); }
  q += " ORDER BY pr.created_at DESC";
  return db.prepare(q).all(...params);
}

function approveParking(managerId, parkingId, { months = 1, note }) {
  const parking = db.prepare("SELECT * FROM parking_registrations WHERE parking_id = ?").get(parkingId);
  if (!parking) throw new Error("Không tìm thấy đăng ký");
  if (parking.status !== "pending") throw new Error("Đăng ký đã được xử lý");
  const manager = db.prepare("SELECT manager_id FROM managers WHERE user_id = ?").get(managerId);
  const n = normalizeMonths(months);
  const totalFee = MONTHLY_FEE * n;
  const student = db.prepare("SELECT s.student_id, u.user_id FROM students s JOIN users u ON s.user_id = u.user_id WHERE s.student_id = ?").get(parking.student_id);
  db.transaction(() => {
    const bill = db.prepare(
      `INSERT INTO bills (student_id, title, type, total_amount, deadline_date)
       VALUES (?, ?, 'parking', ?, date('now','+7 days','localtime'))`
    ).run(parking.student_id, `Phí gửi xe ${n} tháng – ${parking.license_plate}`, totalFee);
    db.prepare(
      `UPDATE parking_registrations SET status='pending_payment', valid_from=NULL,
       valid_until=NULL, monthly_fee=?, bill_id=?, processed_at=datetime('now','localtime'),
       processed_by=?, note=? WHERE parking_id=?`
    ).run(MONTHLY_FEE, bill.lastInsertRowid, manager?.manager_id||null, note||null, parkingId);
    db.prepare("INSERT INTO notifications (user_id, title, content, type, link) VALUES (?,?,?,?,?)")
      .run(student.user_id, "Đăng ký gửi xe được duyệt", `Biển số ${parking.license_plate} đã được duyệt. Vui lòng thanh toán phí ${totalFee.toLocaleString("vi-VN")} VND để kích hoạt vé.`, "parking", "/student/parking");
  })();
  return { success: true };
}

function rejectParking(managerId, parkingId, { note }) {
  const parking = db.prepare("SELECT * FROM parking_registrations WHERE parking_id = ?").get(parkingId);
  if (!parking) throw new Error("Không tìm thấy đăng ký");
  if (parking.status !== "pending") throw new Error("Đăng ký đã được xử lý");
  const manager = db.prepare("SELECT manager_id FROM managers WHERE user_id = ?").get(managerId);
  const student = db.prepare("SELECT s.student_id, u.user_id FROM students s JOIN users u ON s.user_id = u.user_id WHERE s.student_id = ?").get(parking.student_id);
  db.prepare("UPDATE parking_registrations SET status='rejected', processed_at=datetime('now','localtime'), processed_by=?, note=? WHERE parking_id=?")
    .run(manager?.manager_id||null, note||null, parkingId);
  db.prepare("INSERT INTO notifications (user_id, title, content, type) VALUES (?,?,?,'parking')")
    .run(student.user_id, "Đăng ký gửi xe bị từ chối", note||"Đăng ký gửi xe của bạn đã bị từ chối.");
  return { success: true };
}

function getParkingLogs({ parking_id } = {}) {
  let q = `SELECT pl.*, pr.license_plate, pr.vehicle_type, u.full_name, s.student_code
           FROM parking_logs pl
           JOIN parking_registrations pr ON pl.parking_id = pr.parking_id
           JOIN students s ON pr.student_id = s.student_id
           JOIN users u ON s.user_id = u.user_id`;
  const params = [];
  if (parking_id) { q += " WHERE pl.parking_id = ?"; params.push(parking_id); }
  q += " ORDER BY pl.logged_at DESC LIMIT 200";
  return db.prepare(q).all(...params);
}

function logParkingAction(parkingId, { action, note }) {
  if (!["enter", "exit"].includes(action)) throw new Error("Hành động gửi xe không hợp lệ");
  const parking = db.prepare("SELECT parking_id, status FROM parking_registrations WHERE parking_id = ?").get(parkingId);
  if (!parking) throw new Error("Không tìm thấy vé xe");
  if (parking.status !== "active") throw new Error("Chỉ ghi nhận ra/vào với vé xe đang hoạt động");
  db.prepare("INSERT INTO parking_logs (parking_id, action, note) VALUES (?, ?, ?)").run(parkingId, action, note||null);
  return { success: true };
}

function finalizePaidParkingByBill(bill) {
  const parking = db.prepare("SELECT * FROM parking_registrations WHERE bill_id = ?").get(bill.bill_id);
  if (!parking) return { success: true, skipped: true };

  const months = monthsFromBillAmount(bill.total_amount);
  if (parking.status === "pending_payment") {
    const validUntil = addMonths(null, months);
    db.prepare(
      `UPDATE parking_registrations
       SET status = 'active', valid_from = date('now','localtime'), valid_until = ?
       WHERE parking_id = ?`
    ).run(validUntil, parking.parking_id);
    return { success: true, status: "active", valid_until: validUntil };
  }

  if (parking.status === "active") {
    const validUntil = addMonths(parking.valid_until, months);
    db.prepare("UPDATE parking_registrations SET valid_until = ? WHERE parking_id = ?")
      .run(validUntil, parking.parking_id);
    return { success: true, status: "extended", valid_until: validUntil };
  }

  return { success: true, skipped: true };
}

module.exports = {
  getMyParking,
  registerParking,
  extendParking,
  cancelParking,
  getAllParkings,
  approveParking,
  rejectParking,
  getParkingLogs,
  logParkingAction,
  finalizePaidParkingByBill,
};
