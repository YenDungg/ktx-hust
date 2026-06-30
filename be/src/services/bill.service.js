const db = require('../config/database');
const notificationService = require('./notification.service');
const cardService = require('./card.service');
const parkingService = require('./parking.service');

// Lấy danh sách hóa đơn (quản lý, có filter)
const getAll = ({ type, payment_status, building_id, month, year, page = 1, limit = 10 } = {}) => {
  const offset = (page - 1) * limit;
  let query = `
    SELECT b.*, u.full_name as student_name, s.student_code,
           c.status as contract_status, c.room_id,
           r.room_number, bd.name as building_name,
           rp.name as period_name, rp.started_date, rp.end_date
    FROM bills b
    JOIN students s ON b.student_id = s.student_id
    JOIN users u ON s.user_id = u.user_id
    LEFT JOIN contracts c ON b.contract_id = c.contract_id
    LEFT JOIN rooms r ON c.room_id = r.room_id
    LEFT JOIN buildings bd ON r.building_id = bd.building_id
    LEFT JOIN registration_periods rp ON c.period_id = rp.period_id
    WHERE 1=1
  `;
  const params = [];

  if (type) { query += ' AND b.type = ?'; params.push(type); }
  if (payment_status) { query += ' AND b.payment_status = ?'; params.push(payment_status); }

  const total = db.prepare(`SELECT COUNT(*) as count FROM (${query})`).get(...params).count;
  query += ' ORDER BY b.created_date DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  return { data: db.prepare(query).all(...params), total, page: Number(page), limit: Number(limit) };
};

// Hóa đơn của sinh viên hiện tại
const getMy = (userId) => {
  const student = db.prepare('SELECT student_id FROM students WHERE user_id = ?').get(userId);
  if (!student) throw { status: 404, message: 'Không tìm thấy hồ sơ sinh viên.' };

  return db.prepare(`
    SELECT b.*, c.status as contract_status, c.room_id,
           r.room_number, bd.name as building_name,
           rp.name as period_name, rp.started_date, rp.end_date
    FROM bills b
    LEFT JOIN contracts c ON b.contract_id = c.contract_id
    LEFT JOIN rooms r ON c.room_id = r.room_id
    LEFT JOIN buildings bd ON r.building_id = bd.building_id
    LEFT JOIN registration_periods rp ON c.period_id = rp.period_id
    WHERE b.student_id = ?
    ORDER BY b.created_date DESC
  `).all(student.student_id);
};

// Chi tiết hóa đơn
const getById = (billId) => {
  const bill = db.prepare(`
    SELECT b.*, u.full_name as student_name, s.student_code,
           c.status as contract_status, c.room_id,
           r.room_number, bd.name as building_name,
           rp.name as period_name, rp.started_date, rp.end_date
    FROM bills b
    JOIN students s ON b.student_id = s.student_id
    JOIN users u ON s.user_id = u.user_id
    LEFT JOIN contracts c ON b.contract_id = c.contract_id
    LEFT JOIN rooms r ON c.room_id = r.room_id
    LEFT JOIN buildings bd ON r.building_id = bd.building_id
    LEFT JOIN registration_periods rp ON c.period_id = rp.period_id
    WHERE b.bill_id = ?
  `).get(billId);

  if (!bill) throw { status: 404, message: 'Không tìm thấy hóa đơn.' };

  // Nếu là hóa đơn điện nước, lấy thêm chi tiết chỉ số
  if (bill.type === 'utility') {
    bill.utility_reading = db.prepare('SELECT * FROM utility_readings WHERE bill_id = ?').get(billId);
    if (!bill.utility_reading && bill.room_id) {
      const match = String(bill.title || '').match(/tháng\s+(\d{1,2})\/(\d{4})/i);
      if (match) {
        bill.utility_reading = db.prepare(`
          SELECT * FROM utility_readings
          WHERE room_id = ? AND month = ? AND year = ?
        `).get(bill.room_id, Number(match[1]), Number(match[2]));
      }
    }
  }

  return bill;
};

// Tạo hóa đơn điện nước (quản lý)
const createUtilityBill = (managerId, data) => {
  const { room_id, month, year, electric_unit_price, electric_old, electric_new,
    water_unit_price, water_old, water_new } = data;

  if (electric_new < electric_old) throw { status: 400, message: 'Chỉ số điện mới không được nhỏ hơn chỉ số cũ.' };
  if (water_new < water_old) throw { status: 400, message: 'Chỉ số nước mới không được nhỏ hơn chỉ số cũ.' };

  // Lấy thông tin phòng và sinh viên đang ở
  const room = db.prepare(`
    SELECT r.*, b.name as building_name FROM rooms r JOIN buildings b ON r.building_id = b.building_id WHERE r.room_id = ?
  `).get(room_id);
  if (!room) throw { status: 404, message: 'Không tìm thấy phòng.' };

  // Lấy tất cả sinh viên đang ở phòng này (lấy từ contract)
  const contracts = db.prepare("SELECT * FROM contracts WHERE room_id = ? AND status = 'active'").all(room_id);
  if (contracts.length === 0) throw { status: 400, message: 'Phòng này chưa có sinh viên ở (không có hợp đồng active).' };

  const electricAmount = (electric_new - electric_old) * electric_unit_price;
  const waterAmount = (water_new - water_old) * water_unit_price;
  const totalAmount = electricAmount + waterAmount;
  const perStudentAmount = Math.round(totalAmount / contracts.length);

  const result = db.transaction(() => {
    // Lấy manager
    const manager = db.prepare('SELECT manager_id FROM managers WHERE user_id = ?').get(managerId);

    const existing = db.prepare(`
      SELECT reading_id FROM utility_readings WHERE room_id = ? AND month = ? AND year = ?
    `).get(room_id, month, year);
    if (existing) throw { status: 409, message: 'Phòng này đã có hóa đơn điện nước cho tháng đã chọn.' };

    const billIds = contracts.map((contract) =>
      db.prepare(`
        INSERT INTO bills (student_id, contract_id, title, type, total_amount, deadline_date)
        VALUES (?, ?, ?, 'utility', ?, date('now', '+15 days', 'localtime'))
      `).run(
        contract.student_id,
        contract.contract_id,
        `Điện nước tháng ${month}/${year} - P${room.room_number} ${room.building_name}`,
        perStudentAmount
      ).lastInsertRowid
    );

    // Lưu chỉ số điện nước
    db.prepare(`
      INSERT INTO utility_readings (room_id, bill_id, month, year, electric_unit_price, electric_old, electric_new, water_unit_price, water_old, water_new, confirmed_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(room_id, billIds[0], month, year, electric_unit_price, electric_old, electric_new, water_unit_price, water_old, water_new, manager ? manager.manager_id : null);

    contracts.forEach((contract) => {
      notificationService.createForStudent(contract.student_id, {
        title: 'Có hóa đơn điện nước mới',
        content: `Hóa đơn điện nước tháng ${month}/${year} đã được tạo.`,
        type: 'bill',
        link: '/student/bill-service',
      });
    });

    return billIds;
  })();

  return result.map(getById);
};

// Cập nhật hóa đơn (chỉnh sửa chỉ số)
const update = (billId, data) => {
  const bill = getById(billId);
  if (bill.payment_status === 'paid') throw { status: 400, message: 'Hóa đơn đã thanh toán, không thể chỉnh sửa.' };

  if (bill.type === 'utility' && data.electric_new !== undefined) {
    const { electric_old, electric_new, water_old, water_new, electric_unit_price, water_unit_price } = data;
    if (electric_new < electric_old) throw { status: 400, message: 'Chỉ số điện mới không được nhỏ hơn chỉ số cũ.' };
    if (water_new < water_old) throw { status: 400, message: 'Chỉ số nước mới không được nhỏ hơn chỉ số cũ.' };
    const electricAmount = (electric_new - electric_old) * electric_unit_price;
    const waterAmount = (water_new - water_old) * water_unit_price;
    const contracts = db.prepare(`
      SELECT contract_id FROM contracts WHERE room_id = ? AND status = 'active'
    `).all(bill.room_id);
    const divisor = Math.max(contracts.length, 1);
    const totalAmount = Math.round((electricAmount + waterAmount) / divisor);

    const reading = db.prepare('SELECT * FROM utility_readings WHERE bill_id = ?').get(billId)
      || bill.utility_reading;
    db.prepare(`
      UPDATE bills
      SET total_amount = ?
      WHERE type = 'utility'
        AND contract_id IN (SELECT contract_id FROM contracts WHERE room_id = ?)
        AND title = ?
        AND payment_status = 'unpaid'
    `).run(totalAmount, bill.room_id, bill.title);
    db.prepare(`
      UPDATE utility_readings SET electric_old = ?, electric_new = ?, water_old = ?, water_new = ?,
             electric_unit_price = ?, water_unit_price = ? WHERE bill_id = ?
    `).run(electric_old, electric_new, water_old, water_new, electric_unit_price, water_unit_price, reading?.bill_id || billId);
  }

  return getById(billId);
};

// Sinh viên xác nhận thanh toán
const pay = (billId, userId, paymentMethod) => {
  const student = db.prepare('SELECT student_id FROM students WHERE user_id = ?').get(userId);
  if (!student) throw { status: 404, message: 'Không tìm thấy sinh viên.' };

  const bill = db.prepare('SELECT * FROM bills WHERE bill_id = ?').get(billId);
  if (!bill) throw { status: 404, message: 'Không tìm thấy hóa đơn.' };
  if (bill.student_id !== student.student_id) throw { status: 403, message: 'Bạn không có quyền thanh toán hóa đơn này.' };
  if (bill.payment_status === 'paid') throw { status: 400, message: 'Hóa đơn này đã được thanh toán.' };

  db.transaction(() => {
    db.prepare(`
      UPDATE bills
      SET payment_status = 'paid', payment_method = ?, payment_date = datetime('now','localtime')
      WHERE bill_id = ?
    `).run(paymentMethod || 'Chuyển khoản', billId);

    if (bill.type === 'room' && bill.contract_id) {
      db.prepare(`
        UPDATE contracts
        SET status = 'active'
        WHERE contract_id = ? AND status = 'pending_payment'
      `).run(bill.contract_id);
      cardService.ensureCardForActiveResident(bill.student_id);
    }

    if (bill.type === 'card_fee') {
      cardService.finalizePaidCardRequestByBill(bill.bill_id);
    }

    if (bill.type === 'parking') {
      parkingService.finalizePaidParkingByBill(bill);
    }

    const linkByType = {
      room: '/student/bill-room',
      utility: '/student/bill-service',
      card_fee: '/student/residence',
      parking: '/student/parking',
    };

    notificationService.createForStudent(bill.student_id, {
      title: 'Thanh toán thành công',
      content: `${bill.title} đã được ghi nhận thanh toán.`,
      type: 'bill',
      link: linkByType[bill.type] || '/student/bill-service',
    });
  })();

  return getById(billId);
};

module.exports = { getAll, getMy, getById, createUtilityBill, update, pay };
