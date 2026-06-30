const db = require('../config/database');
const notificationService = require('./notification.service');

const WAITLIST_ROOM_PAYMENT_FIELDS = `
  (
    SELECT rb.bill_id
    FROM contracts c
    JOIN bills rb ON rb.contract_id = c.contract_id AND rb.type = 'room'
    WHERE c.student_id = w.student_id
      AND c.room_id = w.desired_room_id
      AND (w.period_id IS NULL OR c.period_id = w.period_id)
      AND c.status IN ('pending_payment', 'active', 'cancelled')
    ORDER BY
      CASE WHEN rb.payment_status = 'unpaid' THEN 0 ELSE 1 END,
      rb.bill_id DESC
    LIMIT 1
  ) AS room_bill_id,
  (
    SELECT rb.payment_status
    FROM contracts c
    JOIN bills rb ON rb.contract_id = c.contract_id AND rb.type = 'room'
    WHERE c.student_id = w.student_id
      AND c.room_id = w.desired_room_id
      AND (w.period_id IS NULL OR c.period_id = w.period_id)
      AND c.status IN ('pending_payment', 'active', 'cancelled')
    ORDER BY
      CASE WHEN rb.payment_status = 'unpaid' THEN 0 ELSE 1 END,
      rb.bill_id DESC
    LIMIT 1
  ) AS room_payment_status,
  (
    SELECT rb.total_amount
    FROM contracts c
    JOIN bills rb ON rb.contract_id = c.contract_id AND rb.type = 'room'
    WHERE c.student_id = w.student_id
      AND c.room_id = w.desired_room_id
      AND (w.period_id IS NULL OR c.period_id = w.period_id)
      AND c.status IN ('pending_payment', 'active', 'cancelled')
    ORDER BY
      CASE WHEN rb.payment_status = 'unpaid' THEN 0 ELSE 1 END,
      rb.bill_id DESC
    LIMIT 1
  ) AS room_bill_amount,
  (
    SELECT c.status
    FROM contracts c
    JOIN bills rb ON rb.contract_id = c.contract_id AND rb.type = 'room'
    WHERE c.student_id = w.student_id
      AND c.room_id = w.desired_room_id
      AND (w.period_id IS NULL OR c.period_id = w.period_id)
      AND c.status IN ('pending_payment', 'active', 'cancelled')
    ORDER BY
      CASE WHEN rb.payment_status = 'unpaid' THEN 0 ELSE 1 END,
      rb.bill_id DESC
    LIMIT 1
  ) AS room_contract_status
`;

// -------------------------------------------------------
// Helper: Lấy thông tin đầy đủ của một đơn
// -------------------------------------------------------
const getDetail = (waitlistId) => {
  const item = db.prepare(`
    SELECT w.*,
           u.full_name as student_name,
           s.student_code,
           r.room_number as desired_room_number,
           b.name as desired_building_name,
           ${WAITLIST_ROOM_PAYMENT_FIELDS}
    FROM waitlists w
    JOIN students s ON w.student_id = s.student_id
    JOIN users u ON s.user_id = u.user_id
    LEFT JOIN rooms r ON w.desired_room_id = r.room_id
    LEFT JOIN buildings b ON r.building_id = b.building_id
    WHERE w.waitlist_id = ?
  `).get(waitlistId);

  if (!item) throw { status: 404, message: 'Không tìm thấy đơn đăng ký.' };
  return item;
};

const getActiveContract = (studentId) => db.prepare(`
  SELECT c.*, r.room_number, b.name as building_name
  FROM contracts c
  JOIN rooms r ON c.room_id = r.room_id
  JOIN buildings b ON r.building_id = b.building_id
  WHERE c.student_id = ? AND c.status = 'active'
  LIMIT 1
`).get(studentId);

const getRegistrationBlockingContract = (studentId) => db.prepare(`
  SELECT c.*, r.room_number, b.name as building_name
  FROM contracts c
  JOIN rooms r ON c.room_id = r.room_id
  JOIN buildings b ON r.building_id = b.building_id
  WHERE c.student_id = ? AND c.status IN ('pending_payment', 'active')
  LIMIT 1
`).get(studentId);

const notifyStudent = (studentId, payload) =>
  notificationService.createForStudent(studentId, payload);

const hasUnpaidBills = (studentId) =>
  !!db.prepare(`
    SELECT bill_id
    FROM bills
    WHERE student_id = ? AND payment_status = 'unpaid'
    LIMIT 1
  `).get(studentId);

const getActivePersonalAssetAssignment = (studentId) => db.prepare(`
  SELECT pa.personal_asset_id, pau.asset_code, at.name AS asset_name
  FROM personal_assets pa
  JOIN personal_asset_units pau ON pa.asset_unit_id = pau.asset_unit_id
  JOIN asset_types at ON pau.type_id = at.type_id
  WHERE pa.student_id = ? AND pa.returned_date IS NULL
  LIMIT 1
`).get(studentId);

const resolveOpenRegistrationPeriod = (periodId) => {
  const query = `
    SELECT *
    FROM registration_periods
    WHERE is_active = 1
      AND datetime(open_date) <= datetime('now', 'localtime')
      AND datetime(close_date) >= datetime('now', 'localtime')
      ${periodId ? 'AND period_id = ?' : ''}
    ORDER BY open_date DESC
    LIMIT 1
  `;
  const period = periodId
    ? db.prepare(query).get(periodId)
    : db.prepare(query).get();

  if (!period) {
    throw { status: 400, message: 'Hiện không có kỳ đăng ký đang mở.' };
  }
  return period;
};

const cleanupExpiredPendingRoomPayments = () => {
  const expired = db.prepare(`
    SELECT c.contract_id, c.student_id, c.room_id, b.bill_id, b.deadline_date
    FROM contracts c
    JOIN bills b ON b.contract_id = c.contract_id AND b.type = 'room'
    WHERE c.status = 'pending_payment'
      AND b.payment_status = 'unpaid'
      AND b.deadline_date IS NOT NULL
      AND date(b.deadline_date) < date('now', 'localtime')
  `).all();

  if (!expired.length) return 0;

  db.transaction(() => {
    expired.forEach((item) => {
      db.prepare("DELETE FROM bills WHERE bill_id = ? AND payment_status = 'unpaid'").run(item.bill_id);
      db.prepare("UPDATE contracts SET status = 'cancelled' WHERE contract_id = ?").run(item.contract_id);
      db.prepare(`
        UPDATE waitlists
        SET status = 'cancelled', note = COALESCE(note, 'Quá hạn thanh toán tiền phòng.')
        WHERE student_id = ? AND desired_room_id = ? AND request_type = 'register' AND status = 'approved'
      `).run(item.student_id, item.room_id);
      db.prepare("UPDATE rooms SET current_occupancy = MAX(0, current_occupancy - 1) WHERE room_id = ?").run(item.room_id);
      db.prepare(`
        UPDATE rooms
        SET status = CASE
          WHEN status = 'maintenance' THEN 'maintenance'
          WHEN current_occupancy >= capacity THEN 'full'
          ELSE 'available'
        END
        WHERE room_id = ?
      `).run(item.room_id);
      notifyStudent(item.student_id, {
        title: 'Đơn đăng ký phòng đã bị hủy',
        content: 'Bạn đã quá hạn thanh toán tiền phòng, chỗ giữ đã được giải phóng.',
        type: 'waitlist',
        link: '/student/register-room',
      });
    });
  })();

  return expired.length;
};

const getRoomBillForRegisterWaitlist = (waitlist) => {
  if (waitlist.request_type !== 'register') return null;

  const periodClause = waitlist.period_id ? 'AND c.period_id = ?' : 'AND c.period_id IS NULL';
  const params = [waitlist.student_id, waitlist.desired_room_id];
  if (waitlist.period_id) params.push(waitlist.period_id);

  return db.prepare(`
    SELECT c.contract_id, c.room_id, c.status as contract_status,
           rb.bill_id, rb.payment_status, rb.total_amount
    FROM contracts c
    LEFT JOIN bills rb ON rb.contract_id = c.contract_id AND rb.type = 'room'
    WHERE c.student_id = ?
      AND c.room_id = ?
      ${periodClause}
      AND c.status IN ('pending_payment', 'active', 'cancelled')
    ORDER BY
      CASE WHEN rb.payment_status = 'unpaid' THEN 0 ELSE 1 END,
      c.contract_id DESC
    LIMIT 1
  `).get(...params);
};

const getRoomForApproval = (roomId) => {
  if (!roomId) throw { status: 400, message: 'Đơn chưa chọn phòng mong muốn.' };

  const room = db.prepare(`
    SELECT r.*, b.name as building_name
    FROM rooms r JOIN buildings b ON r.building_id = b.building_id
    WHERE r.room_id = ?
  `).get(roomId);

  if (!room) throw { status: 404, message: 'Phòng mong muốn không tồn tại.' };
  if (room.current_occupancy >= room.capacity) throw { status: 400, message: 'Phòng đã hết chỗ.' };
  if (room.status === 'maintenance') throw { status: 400, message: 'Phòng đang bảo trì, không thể duyệt.' };

  return room;
};

const ensureRoomMatchesStudentGender = (studentId, room) => {
  const student = db.prepare(`
    SELECT u.gender
    FROM students s
    JOIN users u ON s.user_id = u.user_id
    WHERE s.student_id = ?
  `).get(studentId);

  if (student?.gender && room.gender && student.gender !== room.gender) {
    throw {
      status: 400,
      message: `Phòng này dành cho sinh viên ${room.gender}. Không phù hợp với giới tính trong hồ sơ của bạn.`,
    };
  }
};

const cleanupRejectedRegisterArtifacts = (waitlist) => {
  if (waitlist.request_type !== 'register' || !waitlist.desired_room_id) return 0;

  const periodClause = waitlist.period_id ? 'AND period_id = ?' : 'AND period_id IS NULL';
  const params = [waitlist.student_id, waitlist.desired_room_id];
  if (waitlist.period_id) params.push(waitlist.period_id);

  const contracts = db.prepare(`
    SELECT contract_id, room_id
    FROM contracts
    WHERE student_id = ?
      AND room_id = ?
      AND status IN ('pending_payment', 'active')
      ${periodClause}
  `).all(...params);

  if (contracts.length === 0) return 0;

  const cancellableContracts = contracts.filter((contract) => {
    const paidRoomBill = db.prepare("SELECT bill_id FROM bills WHERE contract_id = ? AND type = 'room' AND payment_status = 'paid'").get(contract.contract_id);
    return !paidRoomBill;
  });

  cancellableContracts.forEach((contract) => {
    db.prepare(`
      DELETE FROM utility_readings
      WHERE bill_id IN (SELECT bill_id FROM bills WHERE contract_id = ? AND payment_status = 'unpaid')
    `).run(contract.contract_id);

    db.prepare("DELETE FROM bills WHERE contract_id = ? AND payment_status = 'unpaid'").run(contract.contract_id);
    db.prepare("UPDATE contracts SET status = 'cancelled' WHERE contract_id = ?").run(contract.contract_id);
  });

  const rooms = [...new Set(cancellableContracts.map((contract) => contract.room_id))];
  rooms.forEach((roomId) => {
    const decrement = cancellableContracts.filter((contract) => contract.room_id === roomId).length;
    db.prepare("UPDATE rooms SET current_occupancy = MAX(0, current_occupancy - ?) WHERE room_id = ?")
      .run(decrement, roomId);
    db.prepare(`
      UPDATE rooms
      SET status = CASE
        WHEN status = 'maintenance' THEN 'maintenance'
        WHEN current_occupancy >= capacity THEN 'full'
        ELSE 'available'
      END
      WHERE room_id = ?
    `).run(roomId);
  });

  return cancellableContracts.length;
};

const cleanupRejectedRegisterArtifactsForStudent = (studentId) => {
  const rejectedRegisterRequests = db.prepare(`
    SELECT * FROM waitlists
    WHERE student_id = ? AND request_type = 'register' AND status = 'rejected'
  `).all(studentId);

  return rejectedRegisterRequests.reduce(
    (count, item) => count + cleanupRejectedRegisterArtifacts(item),
    0
  );
};

const repairRejectedRegisterArtifacts = () => {
  const rejectedRegisterRequests = db.prepare(`
    SELECT * FROM waitlists
    WHERE request_type = 'register' AND status = 'rejected'
  `).all();

  return rejectedRegisterRequests.reduce(
    (count, item) => count + cleanupRejectedRegisterArtifacts(item),
    0
  );
};

const repairPendingRoomPaymentContracts = () => {
  const result = db.prepare(`
    UPDATE contracts
    SET status = 'pending_payment'
    WHERE status = 'active'
      AND contract_id IN (
        SELECT c.contract_id
        FROM contracts c
        JOIN bills b ON b.contract_id = c.contract_id
        WHERE b.type = 'room' AND b.payment_status = 'unpaid'
      )
  `).run();

  return result.changes;
};

// Lấy tất cả đơn (quản lý) với filter
const getAll = ({ request_type, status, page = 1, limit = 10 } = {}) => {
  cleanupExpiredPendingRoomPayments();
  const offset = (page - 1) * limit;
  let query = `
    SELECT w.*, u.full_name as student_name, s.student_code,
           r.room_number as desired_room_number, b.name as desired_building_name,
           ${WAITLIST_ROOM_PAYMENT_FIELDS}
    FROM waitlists w
    JOIN students s ON w.student_id = s.student_id
    JOIN users u ON s.user_id = u.user_id
    LEFT JOIN rooms r ON w.desired_room_id = r.room_id
    LEFT JOIN buildings b ON r.building_id = b.building_id
    WHERE 1=1
  `;
  const params = [];

  if (request_type) { query += ' AND w.request_type = ?'; params.push(request_type); }
  if (status) { query += ' AND w.status = ?'; params.push(status); }

  const total = db.prepare(`SELECT COUNT(*) as count FROM (${query})`).get(...params).count;

  query += ' ORDER BY w.created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  return { data: db.prepare(query).all(...params), total, page: Number(page), limit: Number(limit) };
};

// Sinh viên xem đơn của mình
const getMy = (userId) => {
  cleanupExpiredPendingRoomPayments();
  const student = db.prepare('SELECT student_id FROM students WHERE user_id = ?').get(userId);
  if (!student) throw { status: 404, message: 'Không tìm thấy hồ sơ sinh viên.' };

  return db.prepare(`
    SELECT w.*, r.room_number as desired_room_number, b.name as desired_building_name,
           ${WAITLIST_ROOM_PAYMENT_FIELDS}
    FROM waitlists w
    LEFT JOIN rooms r ON w.desired_room_id = r.room_id
    LEFT JOIN buildings b ON r.building_id = b.building_id
    WHERE w.student_id = ?
    ORDER BY w.created_at DESC
  `).all(student.student_id);
};

// Sinh viên đăng ký phòng mới
const registerRoom = (userId, { desired_room_id, period_id, reason }) => {
  cleanupExpiredPendingRoomPayments();
  const student = db.prepare('SELECT * FROM students WHERE user_id = ?').get(userId);
  if (!student) throw { status: 404, message: 'Không tìm thấy hồ sơ sinh viên.' };
  const period = resolveOpenRegistrationPeriod(period_id);

  cleanupRejectedRegisterArtifactsForStudent(student.student_id);

  // Kiểm tra có hợp đồng active chưa
  const activeContract = getRegistrationBlockingContract(student.student_id);
  if (activeContract) {
    throw { status: 400, message: 'Bạn đang có hợp đồng hiệu lực hoặc hóa đơn phòng chờ thanh toán. Không thể đăng ký mới.' };
  }

  // Kiểm tra có đơn pending chưa
  const pendingRequest = db.prepare("SELECT * FROM waitlists WHERE student_id = ? AND status = 'pending'").get(student.student_id);
  if (pendingRequest) throw { status: 400, message: 'Bạn đang có đơn chờ xử lý.' };

  // Kiểm tra phòng còn chỗ không
  const room = db.prepare("SELECT * FROM rooms WHERE room_id = ?").get(desired_room_id);
  if (!room) throw { status: 404, message: 'Phòng không tồn tại.' };
  if (room.status !== 'available') throw { status: 400, message: 'Phòng hiện không sẵn sàng đăng ký.' };
  if (room.current_occupancy >= room.capacity) throw { status: 400, message: 'Phòng đã hết chỗ.' };
  ensureRoomMatchesStudentGender(student.student_id, room);

  const result = db.prepare(`
    INSERT INTO waitlists (student_id, request_type, desired_room_id, reason, period_id)
    VALUES (?, 'register', ?, ?, ?)
  `).run(student.student_id, desired_room_id, reason || null, period.period_id);

  return getDetail(result.lastInsertRowid);
};

// Sinh viên đăng ký chuyển phòng
const changeRoom = (userId, { desired_room_id, reason }) => {
  cleanupExpiredPendingRoomPayments();
  const student = db.prepare('SELECT * FROM students WHERE user_id = ?').get(userId);
  if (!student) throw { status: 404, message: 'Không tìm thấy hồ sơ sinh viên.' };

  const activeContract = db.prepare("SELECT * FROM contracts WHERE student_id = ? AND status = 'active'").get(student.student_id);
  if (!activeContract) throw { status: 400, message: 'Bạn chưa có hợp đồng. Không thể yêu cầu chuyển phòng.' };
  if (hasUnpaidBills(student.student_id)) throw { status: 400, message: 'Bạn còn hóa đơn chưa thanh toán. Vui lòng thanh toán trước khi chuyển phòng.' };

  const room = db.prepare("SELECT * FROM rooms WHERE room_id = ?").get(desired_room_id);
  if (!room) throw { status: 404, message: 'Phòng không tồn tại.' };
  if (room.status !== 'available') throw { status: 400, message: 'Phòng đích hiện không sẵn sàng.' };
  if (room.current_occupancy >= room.capacity) throw { status: 400, message: 'Phòng đích đã hết chỗ.' };
  ensureRoomMatchesStudentGender(student.student_id, room);
  if (activeContract.room_id === Number(desired_room_id)) throw { status: 400, message: 'Phòng mới không được trùng phòng hiện tại.' };

  const pendingRequest = db.prepare("SELECT waitlist_id FROM waitlists WHERE student_id = ? AND status = 'pending'").get(student.student_id);
  if (pendingRequest) throw { status: 400, message: 'Bạn đang có đơn chờ xử lý.' };

  const result = db.prepare(`
    INSERT INTO waitlists (student_id, request_type, desired_room_id, reason)
    VALUES (?, 'change', ?, ?)
  `).run(student.student_id, desired_room_id, reason || null);

  return getDetail(result.lastInsertRowid);
};

// Sinh viên đăng ký trả phòng
const leaveRoom = (userId, { reason, leave_date }) => {
  const student = db.prepare('SELECT * FROM students WHERE user_id = ?').get(userId);
  if (!student) throw { status: 404, message: 'Không tìm thấy hồ sơ sinh viên.' };

  const activeContract = getActiveContract(student.student_id);
  if (!activeContract) throw { status: 400, message: 'Bạn chưa có hợp đồng để trả phòng.' };

  const pendingLeaveRequest = db.prepare(`
    SELECT waitlist_id
    FROM waitlists
    WHERE student_id = ? AND request_type = 'leave' AND status = 'pending'
  `).get(student.student_id);
  if (pendingLeaveRequest) throw { status: 400, message: 'Bạn đang có đơn trả phòng chờ xử lý.' };

  const leaveReason = [
    leave_date ? `Ngày dự kiến trả phòng: ${leave_date}` : null,
    reason || 'Đăng ký trả phòng',
  ].filter(Boolean).join('\n');

  const result = db.prepare(`
    INSERT INTO waitlists (student_id, request_type, desired_room_id, reason, period_id)
    VALUES (?, 'leave', ?, ?, ?)
  `).run(student.student_id, activeContract.room_id, leaveReason, activeContract.period_id || null);

  return getDetail(result.lastInsertRowid);
};

// Sinh viên gia hạn hợp đồng
const extendContract = (userId, { reason, period_id }) => {
  const student = db.prepare('SELECT * FROM students WHERE user_id = ?').get(userId);
  if (!student) throw { status: 404, message: 'Không tìm thấy hồ sơ sinh viên.' };

  const activeContract = db.prepare("SELECT * FROM contracts WHERE student_id = ? AND status = 'active'").get(student.student_id);
  if (!activeContract) throw { status: 400, message: 'Bạn chưa có hợp đồng để gia hạn.' };
  if (hasUnpaidBills(student.student_id)) throw { status: 400, message: 'Bạn còn hóa đơn chưa thanh toán. Không thể gia hạn hợp đồng.' };
  const period = resolveOpenRegistrationPeriod(period_id);

  const pendingExtend = db.prepare(`
    SELECT waitlist_id FROM waitlists
    WHERE student_id = ? AND request_type = 'extend' AND status = 'pending'
    LIMIT 1
  `).get(student.student_id);
  if (pendingExtend) throw { status: 400, message: 'Bạn đang có đơn gia hạn chờ xử lý.' };

  const result = db.prepare(`
    INSERT INTO waitlists (student_id, request_type, reason, period_id)
    VALUES (?, 'extend', ?, ?)
  `).run(student.student_id, reason || 'Gia hạn hợp đồng', period.period_id);

  return getDetail(result.lastInsertRowid);
};

// Quản lý duyệt đơn
const approve = (waitlistId, managerNote) => {
  const waitlist = getDetail(waitlistId);
  if (waitlist.status !== 'pending') throw { status: 400, message: 'Đơn này đã được xử lý.' };

  const context = {};

  if (waitlist.request_type === 'register') {
    const activeContract = getRegistrationBlockingContract(waitlist.student_id);
    if (activeContract) throw { status: 400, message: 'Sinh viên đã có hợp đồng hoặc hóa đơn phòng chờ thanh toán.' };
    context.room = getRoomForApproval(waitlist.desired_room_id);
    ensureRoomMatchesStudentGender(waitlist.student_id, context.room);
    resolveOpenRegistrationPeriod(waitlist.period_id);
  } else if (waitlist.request_type === 'change') {
    context.oldContract = getActiveContract(waitlist.student_id);
    if (!context.oldContract) throw { status: 400, message: 'Sinh viên chưa có hợp đồng đang hiệu lực để chuyển phòng.' };

    context.room = getRoomForApproval(waitlist.desired_room_id);
    ensureRoomMatchesStudentGender(waitlist.student_id, context.room);
    if (hasUnpaidBills(waitlist.student_id)) throw { status: 400, message: 'Sinh viên còn hóa đơn chưa thanh toán.' };
    if (context.oldContract.room_id === waitlist.desired_room_id) {
      throw { status: 400, message: 'Phòng mới không được trùng phòng hiện tại.' };
    }
    const activeAsset = getActivePersonalAssetAssignment(waitlist.student_id);
    if (activeAsset) {
      throw {
        status: 400,
        message: `Sinh vien chua tra ${activeAsset.asset_name} (${activeAsset.asset_code}). Vui long kiem ke vat tu truoc khi duyet chuyen phong.`,
      };
    }
  } else if (waitlist.request_type === 'leave') {
    context.contract = getActiveContract(waitlist.student_id);
    if (!context.contract) throw { status: 400, message: 'Sinh viên chưa có hợp đồng đang hiệu lực để trả phòng.' };

    const unpaidBill = db.prepare(`
      SELECT bill_id
      FROM bills
      WHERE student_id = ? AND payment_status = 'unpaid'
      LIMIT 1
    `).get(waitlist.student_id);
    if (unpaidBill) throw { status: 400, message: 'Sinh viên còn hóa đơn chưa thanh toán. Không thể duyệt trả phòng.' };

    const activeAsset = getActivePersonalAssetAssignment(waitlist.student_id);
    if (activeAsset) {
      throw {
        status: 400,
        message: `Sinh vien chua tra ${activeAsset.asset_name} (${activeAsset.asset_code}). Vui long kiem ke vat tu truoc khi duyet tra phong.`,
      };
    }
  } else if (waitlist.request_type === 'extend') {
    context.contract = getActiveContract(waitlist.student_id);
    if (!context.contract) throw { status: 400, message: 'Sinh viên chưa có hợp đồng đang hiệu lực để gia hạn.' };
    if (!waitlist.period_id) throw { status: 400, message: 'Đơn gia hạn chưa chọn kỳ đăng ký mới.' };
    if (hasUnpaidBills(waitlist.student_id)) throw { status: 400, message: 'Sinh viên còn hóa đơn chưa thanh toán.' };

    resolveOpenRegistrationPeriod(waitlist.period_id);
  }

  db.transaction(() => {
    db.prepare(`
      UPDATE waitlists SET status = 'approved', processed_at = datetime('now','localtime'), note = ?
      WHERE waitlist_id = ?
    `).run(managerNote || null, waitlistId);

    // Xử lý nghiệp vụ tùy loại đơn
    if (waitlist.request_type === 'register') {
      // Tạo hợp đồng mới
      const contractId = db.prepare(`
        INSERT INTO contracts (student_id, room_id, status, period_id)
        VALUES (?, ?, 'pending_payment', ?)
      `).run(waitlist.student_id, waitlist.desired_room_id, waitlist.period_id).lastInsertRowid;

      // Tạo hóa đơn tiền phòng
      db.prepare(`
        INSERT INTO bills (student_id, contract_id, title, type, total_amount, deadline_date)
        VALUES (?, ?, 'Tiền phòng', 'room', ?, date('now', '+10 days', 'localtime'))
      `).run(waitlist.student_id, contractId, context.room.price);

      // Tăng current_occupancy của phòng
      db.prepare("UPDATE rooms SET current_occupancy = current_occupancy + 1 WHERE room_id = ?").run(waitlist.desired_room_id);
      // Cập nhật trạng thái phòng nếu đầy
      db.prepare(`
        UPDATE rooms SET status = CASE WHEN current_occupancy >= capacity THEN 'full' ELSE 'available' END
        WHERE room_id = ?
      `).run(waitlist.desired_room_id);
      notifyStudent(waitlist.student_id, {
        title: 'Đơn đăng ký phòng đã được duyệt',
        content: 'Vui lòng thanh toán tiền phòng trong thời hạn để hoàn tất thủ tục.',
        type: 'waitlist',
        link: '/student/bill-room',
      });

    } else if (waitlist.request_type === 'change') {
      // Chuyển hợp đồng sang phòng mới
      db.prepare("UPDATE rooms SET current_occupancy = MAX(0, current_occupancy - 1) WHERE room_id = ?").run(context.oldContract.room_id);
      db.prepare("UPDATE rooms SET status = 'available' WHERE room_id = ? AND status = 'full'").run(context.oldContract.room_id);
      // Cập nhật hợp đồng
      db.prepare("UPDATE contracts SET room_id = ? WHERE contract_id = ?").run(waitlist.desired_room_id, context.oldContract.contract_id);
      // Tăng occupancy phòng mới
      db.prepare("UPDATE rooms SET current_occupancy = current_occupancy + 1 WHERE room_id = ?").run(waitlist.desired_room_id);
      db.prepare("UPDATE rooms SET status = CASE WHEN current_occupancy >= capacity THEN 'full' ELSE 'available' END WHERE room_id = ?").run(waitlist.desired_room_id);
      notifyStudent(waitlist.student_id, {
        title: 'Yêu cầu chuyển phòng đã được duyệt',
        content: `Bạn đã được chuyển sang phòng ${context.room.building_name}-${context.room.room_number}.`,
        type: 'waitlist',
        link: '/student/residence',
      });

    } else if (waitlist.request_type === 'leave') {
      // Kết thúc hợp đồng
      db.prepare("UPDATE contracts SET status = 'cancelled' WHERE contract_id = ?").run(context.contract.contract_id);
      db.prepare("UPDATE rooms SET current_occupancy = MAX(0, current_occupancy - 1), status = 'available' WHERE room_id = ?").run(context.contract.room_id);
      notifyStudent(waitlist.student_id, {
        title: 'Yêu cầu trả phòng đã được duyệt',
        content: 'Hợp đồng lưu trú của bạn đã được kết thúc.',
        type: 'waitlist',
        link: '/student/residence',
      });

    } else if (waitlist.request_type === 'extend') {
      // Gia hạn: tạo kỳ mới cho hợp đồng (period_id mới)
      db.prepare("UPDATE contracts SET period_id = ?, status = 'active' WHERE contract_id = ?").run(waitlist.period_id, context.contract.contract_id);
      db.prepare(`
        INSERT INTO bills (student_id, contract_id, title, type, total_amount, deadline_date)
        SELECT ?, ?, 'Tiền phòng gia hạn', 'room', r.price, date('now', '+10 days', 'localtime')
        FROM rooms r WHERE r.room_id = ?
      `).run(waitlist.student_id, context.contract.contract_id, context.contract.room_id);
      notifyStudent(waitlist.student_id, {
        title: 'Yêu cầu gia hạn đã được duyệt',
        content: 'Vui lòng kiểm tra hóa đơn tiền phòng gia hạn.',
        type: 'waitlist',
        link: '/student/bill-room',
      });
    }
  })();

  return getDetail(waitlistId);
};

// Quản lý từ chối đơn
const reject = (waitlistId, managerNote) => {
  const waitlist = getDetail(waitlistId);
  if (waitlist.status !== 'pending') throw { status: 400, message: 'Đơn này đã được xử lý.' };
  if (!managerNote || !String(managerNote).trim()) throw { status: 400, message: 'Vui lòng nhập lý do từ chối.' };

  db.transaction(() => {
    db.prepare(`
      UPDATE waitlists SET status = 'rejected', processed_at = datetime('now','localtime'), note = ?
      WHERE waitlist_id = ?
    `).run(managerNote || 'Yêu cầu không được chấp thuận.', waitlistId);

    cleanupRejectedRegisterArtifacts(waitlist);
    notifyStudent(waitlist.student_id, {
      title: 'Yêu cầu của bạn bị từ chối',
      content: managerNote,
      type: 'waitlist',
      link: '/student/register-room',
    });
  })();

  return getDetail(waitlistId);
};

// Sinh viên hủy đơn
const cancel = (waitlistId, userId) => {
  const student = db.prepare('SELECT student_id FROM students WHERE user_id = ?').get(userId);
  if (!student) throw { status: 404, message: 'Không tìm thấy sinh viên.' };

  const waitlist = db.prepare('SELECT * FROM waitlists WHERE waitlist_id = ?').get(waitlistId);
  if (!waitlist) throw { status: 404, message: 'Không tìm thấy đơn.' };
  if (waitlist.student_id !== student.student_id) throw { status: 403, message: 'Bạn không có quyền hủy đơn này.' };
  if (waitlist.status === 'pending') {
    db.prepare("UPDATE waitlists SET status = 'cancelled' WHERE waitlist_id = ?").run(waitlistId);
    notifyStudent(waitlist.student_id, {
      title: 'Đã hủy yêu cầu',
      content: 'Yêu cầu đang chờ xử lý của bạn đã được hủy.',
      type: 'waitlist',
      link: '/student/register-room',
    });
    return { message: 'Đã hủy đơn thành công.' };
  }

  if (waitlist.status === 'approved' && waitlist.request_type === 'register') {
    const roomBill = getRoomBillForRegisterWaitlist(waitlist);
    if (!roomBill || roomBill.payment_status !== 'unpaid') {
      throw { status: 400, message: 'Đơn đã thanh toán hoặc không có hóa đơn phòng chờ thanh toán, không thể hủy.' };
    }

    db.transaction(() => {
      db.prepare("DELETE FROM bills WHERE bill_id = ? AND payment_status = 'unpaid'").run(roomBill.bill_id);
      db.prepare("UPDATE contracts SET status = 'cancelled' WHERE contract_id = ?").run(roomBill.contract_id);
      db.prepare("UPDATE waitlists SET status = 'cancelled' WHERE waitlist_id = ?").run(waitlistId);
      db.prepare("UPDATE rooms SET current_occupancy = MAX(0, current_occupancy - 1) WHERE room_id = ?").run(roomBill.room_id);
      db.prepare(`
        UPDATE rooms
        SET status = CASE
          WHEN status = 'maintenance' THEN 'maintenance'
          WHEN current_occupancy >= capacity THEN 'full'
          ELSE 'available'
        END
        WHERE room_id = ?
      `).run(roomBill.room_id);
      notifyStudent(waitlist.student_id, {
        title: 'Đã hủy đăng ký phòng',
        content: 'Hóa đơn tiền phòng chờ thanh toán đã được hủy và chỗ giữ đã được giải phóng.',
        type: 'waitlist',
        link: '/student/register-room',
      });
    })();

    return { message: 'Đã hủy đơn và hóa đơn phòng chờ thanh toán.' };
  }

  throw { status: 400, message: 'Đơn đã xử lý, không thể hủy.' };
};

module.exports = {
  getAll,
  getMy,
  getDetail,
  registerRoom,
  changeRoom,
  leaveRoom,
  extendContract,
  approve,
  reject,
  cancel,
  repairRejectedRegisterArtifacts,
  repairPendingRoomPaymentContracts,
};
