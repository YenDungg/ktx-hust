const db = require("../config/database");

// ─── Helpers ────────────────────────────────────────────────────────────────
function genCardNumber() {
  // THẺ-YYYYMMDD-XXXXXX
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `THE-${date}-${rand}`;
}

function createCardNumberForStudent(studentId) {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `THE-AUTO-${date}-${String(studentId).padStart(6, "0")}`;
}

function ensureCardForActiveResident(studentId) {
  const activeContract = db
    .prepare(
      `SELECT c.contract_id, rp.end_date, u.user_id
       FROM contracts c
       JOIN students s ON c.student_id = s.student_id
       JOIN users u ON s.user_id = u.user_id
       LEFT JOIN registration_periods rp ON c.period_id = rp.period_id
       WHERE c.student_id = ? AND c.status = 'active'
       ORDER BY c.contract_id DESC
       LIMIT 1`
    )
    .get(studentId);
  if (!activeContract) {
    return { success: true, skipped: true, reason: "no_active_contract" };
  }

  const existingCard = db
    .prepare("SELECT card_id, status FROM student_cards WHERE student_id = ? ORDER BY card_id DESC LIMIT 1")
    .get(studentId);
  if (existingCard) {
    return { success: true, skipped: true, card_id: existingCard.card_id, status: existingCard.status };
  }

  const card = db
    .prepare(
      `INSERT INTO student_cards (student_id, card_number, expiry_date, status, note)
       VALUES (?, ?, ?, 'active', ?)`
    )
    .run(
      studentId,
      createCardNumberForStudent(studentId),
      activeContract.end_date || null,
      "Tự động cấp cho sinh viên đang có hợp đồng hiệu lực."
    );

  db.prepare(
    `INSERT INTO notifications (user_id, title, content, type, link)
     VALUES (?, 'Thẻ nội trú đã được cấp', 'Thẻ nội trú của bạn đã được cấp theo hợp đồng lưu trú đang hiệu lực.', 'card', '/student/residence')`
  ).run(activeContract.user_id);

  return { success: true, card_id: card.lastInsertRowid };
}

// ─── Sinh viên: xem thẻ của mình ────────────────────────────────────────────
function getMyCard(userId) {
  const student = db
    .prepare("SELECT student_id FROM students WHERE user_id = ?")
    .get(userId);
  if (!student) throw new Error("Không tìm thấy hồ sơ sinh viên");

  const card = db
    .prepare(
      `SELECT sc.*, u.full_name, s.student_code
       FROM student_cards sc
       JOIN students s ON sc.student_id = s.student_id
       JOIN users u ON s.user_id = u.user_id
       WHERE sc.student_id = ?
       ORDER BY CASE sc.status
         WHEN 'active' THEN 1
         WHEN 'locked' THEN 2
         WHEN 'replaced' THEN 3
         ELSE 4
       END, sc.card_id DESC
       LIMIT 1`
    )
    .get(student.student_id);

  return card || null;
}

// ─── Sinh viên: gửi yêu cầu cấp lại thẻ ────────────────────────────────────
function requestReissue(userId, { reason }) {
  if (!reason?.trim()) throw new Error("Vui lòng nhập lý do yêu cầu cấp lại thẻ");

  const student = db
    .prepare("SELECT student_id FROM students WHERE user_id = ?")
    .get(userId);
  if (!student) throw new Error("Không tìm thấy hồ sơ sinh viên");

  // Kiểm tra đã có yêu cầu đang pending chưa
  const existing = db
    .prepare(
      "SELECT request_id FROM card_requests WHERE student_id = ? AND status = 'pending'"
    )
    .get(student.student_id);
  if (existing) throw new Error("Bạn đang có yêu cầu cấp lại thẻ đang chờ xử lý");

  // Kiểm tra có thẻ đang active không
  const card = db
    .prepare(
      "SELECT card_id FROM student_cards WHERE student_id = ? AND status = 'active'"
    )
    .get(student.student_id);
  if (!card) throw new Error("Bạn chưa có thẻ nội trú hoặc thẻ đã bị khóa");

  const result = db
    .prepare(
      "INSERT INTO card_requests (student_id, reason) VALUES (?, ?)"
    )
    .run(student.student_id, reason.trim());

  return { request_id: result.lastInsertRowid };
}

// ─── Sinh viên: xem danh sách yêu cầu của mình ──────────────────────────────
function getMyRequests(userId) {
  const student = db
    .prepare("SELECT student_id FROM students WHERE user_id = ?")
    .get(userId);
  if (!student) return [];

  return db
    .prepare(
      `SELECT cr.*, b.payment_status AS bill_payment_status, b.total_amount AS bill_amount
       FROM card_requests cr
       LEFT JOIN bills b ON cr.bill_id = b.bill_id
       WHERE cr.student_id = ?
       ORDER BY cr.created_at DESC`
    )
    .all(student.student_id);
}

// ─── Admin: xem tất cả yêu cầu ──────────────────────────────────────────────
function getAllRequests({ status } = {}) {
  let query = `
    SELECT cr.*, u.full_name, s.student_code,
           sc.card_number AS current_card_number,
           sc.status AS card_status,
           b.payment_status AS bill_payment_status,
           b.total_amount AS bill_amount
    FROM card_requests cr
    JOIN students s ON cr.student_id = s.student_id
    JOIN users u ON s.user_id = u.user_id
    LEFT JOIN student_cards sc ON sc.card_id = (
      SELECT sc2.card_id
      FROM student_cards sc2
      WHERE sc2.student_id = cr.student_id
      ORDER BY CASE sc2.status
        WHEN 'active' THEN 1
        WHEN 'locked' THEN 2
        WHEN 'replaced' THEN 3
        ELSE 4
      END, sc2.card_id DESC
      LIMIT 1
    )
    LEFT JOIN bills b ON cr.bill_id = b.bill_id
  `;
  const params = [];
  if (status) {
    query += " WHERE cr.status = ?";
    params.push(status);
  }
  query += " ORDER BY cr.created_at DESC";
  return db.prepare(query).all(...params);
}

// ─── Admin: duyệt yêu cầu ───────────────────────────────────────────────────
function approveRequest(managerId, requestId, { fee_amount, manager_note }) {
  const req = db
    .prepare("SELECT * FROM card_requests WHERE request_id = ?")
    .get(requestId);
  if (!req) throw new Error("Không tìm thấy yêu cầu");
  if (req.status !== "pending") throw new Error("Yêu cầu đã được xử lý trước đó");

  const manager = db
    .prepare("SELECT manager_id FROM managers WHERE user_id = ?")
    .get(managerId);
  if (!manager) throw new Error("Không tìm thấy hồ sơ quản lý");

  const fee = Math.max(Number(fee_amount) || 0, 0);

  // Lấy thông tin student
  const student = db
    .prepare(
      `SELECT s.student_id, u.user_id, u.full_name
       FROM students s JOIN users u ON s.user_id = u.user_id
       WHERE s.student_id = ?`
    )
    .get(req.student_id);

  const activeCard = db
    .prepare("SELECT card_id FROM student_cards WHERE student_id = ? AND status = 'active'")
    .get(req.student_id);
  if (!activeCard) throw new Error("Sinh viên không có thẻ đang hoạt động để cấp lại");

  const processAll = db.transaction(() => {
    let billId = null;

    // 1. Tạo hóa đơn phí nếu có phí
    if (fee > 0) {
      const billResult = db
        .prepare(
          `INSERT INTO bills (student_id, title, type, total_amount, deadline_date)
           VALUES (?, ?, 'card_fee', ?, date('now','+7 days','localtime'))`
        )
        .run(
          req.student_id,
          `Phí cấp lại thẻ nội trú – ${student.full_name}`,
          fee
        );
      billId = billResult.lastInsertRowid;
    }

    // 2. Khóa thẻ cũ. Nếu có phí, thẻ mới chỉ được phát hành sau khi thanh toán.
    db.prepare(
      "UPDATE student_cards SET status = 'locked' WHERE student_id = ? AND status = 'active'"
    ).run(req.student_id);

    // 3. Phát hành thẻ mới nếu miễn phí.
    let newCardId = null;
    if (fee === 0) {
      const cardNumber = genCardNumber();
      const newCard = db
        .prepare(
          `INSERT INTO student_cards (student_id, card_number, issued_date)
           VALUES (?, ?, date('now','localtime'))`
        )
        .run(req.student_id, cardNumber);
      newCardId = newCard.lastInsertRowid;

      // Cập nhật replaced_by cho thẻ cũ
      db.prepare(
        `UPDATE student_cards SET status = 'replaced', replaced_by = ?
         WHERE student_id = ? AND status = 'locked' AND replaced_by IS NULL`
      ).run(newCardId, req.student_id);
    }

    // 4. Cập nhật yêu cầu
    db.prepare(
      `UPDATE card_requests SET
         status = 'approved', fee_amount = ?, bill_id = ?,
         processed_at = datetime('now','localtime'),
         processed_by = ?, manager_note = ?
       WHERE request_id = ?`
    ).run(fee, billId, manager.manager_id, manager_note || null, requestId);

    // 5. Gửi notification
    db.prepare(
      `INSERT INTO notifications (user_id, title, content, type, link)
       VALUES (?, ?, ?, 'card', '/student/residence')`
    ).run(
      student.user_id,
      "Yêu cầu cấp lại thẻ được duyệt",
      fee > 0
        ? `Yêu cầu của bạn đã được duyệt. Vui lòng thanh toán phí ${fee.toLocaleString("vi-VN")} VND để nhận thẻ mới.`
        : "Yêu cầu của bạn đã được duyệt. Thẻ nội trú mới đã được cấp phát."
    );
  });

  processAll();
  return { success: true };
}

// ─── Admin: từ chối yêu cầu ─────────────────────────────────────────────────
function rejectRequest(managerId, requestId, { manager_note }) {
  const req = db
    .prepare("SELECT * FROM card_requests WHERE request_id = ?")
    .get(requestId);
  if (!req) throw new Error("Không tìm thấy yêu cầu");
  if (req.status !== "pending") throw new Error("Yêu cầu đã được xử lý trước đó");

  const manager = db
    .prepare("SELECT manager_id FROM managers WHERE user_id = ?")
    .get(managerId);
  if (!manager) throw new Error("Không tìm thấy hồ sơ quản lý");

  const student = db
    .prepare("SELECT s.student_id, u.user_id FROM students s JOIN users u ON s.user_id = u.user_id WHERE s.student_id = ?")
    .get(req.student_id);

  db.prepare(
    `UPDATE card_requests SET
       status = 'rejected', processed_at = datetime('now','localtime'),
       processed_by = ?, manager_note = ?
     WHERE request_id = ?`
  ).run(manager.manager_id, manager_note || null, requestId);

  db.prepare(
    `INSERT INTO notifications (user_id, title, content, type)
     VALUES (?, 'Yêu cầu cấp lại thẻ bị từ chối', ?, 'card')`
  ).run(student.user_id, manager_note || "Yêu cầu cấp lại thẻ của bạn đã bị từ chối.");

  return { success: true };
}

// ─── Admin: cấp thẻ mới sau khi sinh viên thanh toán phí ────────────────────
function issueCardAfterPayment(managerId, requestId) {
  const req = db
    .prepare("SELECT * FROM card_requests WHERE request_id = ?")
    .get(requestId);
  if (!req) throw new Error("Không tìm thấy yêu cầu");
  if (req.status !== "approved") throw new Error("Yêu cầu chưa được duyệt");
  if (!req.bill_id) throw new Error("Không có hóa đơn liên quan");

  const bill = db.prepare("SELECT * FROM bills WHERE bill_id = ?").get(req.bill_id);
  if (bill.payment_status !== "paid") throw new Error("Sinh viên chưa thanh toán phí cấp lại thẻ");

  return finalizePaidCardRequestByBill(req.bill_id);
}

// ─── Hệ thống: phát hành thẻ sau khi hóa đơn card_fee đã thanh toán ─────────
function finalizePaidCardRequestByBill(billId) {
  const req = db
    .prepare(
      `SELECT cr.*, u.user_id
       FROM card_requests cr
       JOIN students s ON cr.student_id = s.student_id
       JOIN users u ON s.user_id = u.user_id
       WHERE cr.bill_id = ?`
    )
    .get(billId);
  if (!req || req.status !== "approved") {
    return { success: true, skipped: true };
  }

  const existingActive = db
    .prepare("SELECT card_id, card_number FROM student_cards WHERE student_id = ? AND status = 'active'")
    .get(req.student_id);
  if (existingActive) {
    return {
      success: true,
      card_id: existingActive.card_id,
      card_number: existingActive.card_number,
    };
  }

  const cardNumber = genCardNumber();
  const newCard = db
    .prepare(
      "INSERT INTO student_cards (student_id, card_number, issued_date) VALUES (?, ?, date('now','localtime'))"
    )
    .run(req.student_id, cardNumber);

  db.prepare(
    "UPDATE student_cards SET status = 'replaced', replaced_by = ? WHERE student_id = ? AND status = 'locked' AND replaced_by IS NULL"
  ).run(newCard.lastInsertRowid, req.student_id);

  db.prepare(
    `INSERT INTO notifications (user_id, title, content, type, link)
     VALUES (?, 'Thẻ nội trú mới đã được cấp', 'Thẻ nội trú mới của bạn đã sẵn sàng. Vui lòng đến ban quản lý để nhận thẻ.', 'card', '/student/residence')`
  ).run(req.user_id);

  return { card_id: newCard.lastInsertRowid, card_number: cardNumber, success: true };
}

module.exports = {
  getMyCard,
  requestReissue,
  getMyRequests,
  getAllRequests,
  approveRequest,
  rejectRequest,
  issueCardAfterPayment,
  finalizePaidCardRequestByBill,
  ensureCardForActiveResident,
};
