const db = require("../config/database");
const notificationService = require("./notification.service");

const MAX_IMAGES = 3;
const MAX_IMAGE_BYTES = 1.2 * 1024 * 1024;
const MAX_TOTAL_IMAGE_BYTES = 4 * 1024 * 1024;

function getStudentId(userId) {
  const s = db.prepare("SELECT student_id FROM students WHERE user_id = ?").get(userId);
  if (!s) throw new Error("Không tìm thấy hồ sơ sinh viên");
  return s.student_id;
}

function getStudentUserId(studentId) {
  const s = db.prepare("SELECT user_id FROM students WHERE student_id = ?").get(studentId);
  return s?.user_id || null;
}

function estimateBase64Bytes(value) {
  const base64 = String(value || "").split(",")[1] || "";
  return Math.ceil((base64.length * 3) / 4);
}

function normalizeImages(images) {
  if (!images || images.length === 0) return null;
  if (!Array.isArray(images)) throw new Error("Danh sách ảnh không hợp lệ");
  if (images.length > MAX_IMAGES) throw new Error(`Chỉ được tải tối đa ${MAX_IMAGES} ảnh`);

  let total = 0;
  images.forEach((image) => {
    if (typeof image !== "string" || !image.startsWith("data:image/")) {
      throw new Error("Ảnh không hợp lệ");
    }
    const size = estimateBase64Bytes(image);
    if (size > MAX_IMAGE_BYTES) {
      throw new Error("Mỗi ảnh chỉ được tối đa khoảng 1.2MB sau khi nén");
    }
    total += size;
  });
  if (total > MAX_TOTAL_IMAGE_BYTES) {
    throw new Error("Tổng dung lượng ảnh tối đa khoảng 4MB");
  }

  return JSON.stringify(images);
}

// ─── Helper: lấy thông tin liên hệ của sinh viên ─────────────────────────────
function getStudentContactInfo(studentId) {
  return db.prepare(`
    SELECT s.student_id, s.student_code, u.full_name, u.phone, u.email,
           c.room_id, r.room_number, b.name AS building_name
    FROM students s
    JOIN users u ON s.user_id = u.user_id
    LEFT JOIN contracts c ON c.contract_id = (
      SELECT c2.contract_id
      FROM contracts c2
      WHERE c2.student_id = s.student_id AND c2.status = 'active'
      ORDER BY c2.contract_id DESC
      LIMIT 1
    )
    LEFT JOIN rooms r ON c.room_id = r.room_id
    LEFT JOIN buildings b ON r.building_id = b.building_id
    WHERE s.student_id = ?
  `).get(studentId);
}

// ─── Public: xem danh sách đã duyệt ─────────────────────────────────────────
function getApprovedItems({ category, search, min_price, max_price } = {}) {
  let q = `
    SELECT mi.*, u.full_name AS seller_name, s.student_code AS seller_code,
           (SELECT COUNT(*) FROM marketplace_interests WHERE item_id = mi.item_id) AS interest_count
    FROM marketplace_items mi
    JOIN students s ON mi.seller_id = s.student_id
    JOIN users u ON s.user_id = u.user_id
    WHERE mi.status = 'approved'
  `;
  const params = [];
  if (category) { q += " AND mi.category = ?"; params.push(category); }
  if (search) { q += " AND (mi.title LIKE ? OR mi.description LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }
  if (min_price != null) { q += " AND mi.price >= ?"; params.push(Number(min_price)); }
  if (max_price != null) { q += " AND mi.price <= ?"; params.push(Number(max_price)); }
  q += " ORDER BY mi.approved_at DESC";
  return db.prepare(q).all(...params);
}

// ─── Public: xem chi tiết 1 bài đăng ─────────────────────────────────────────
function getItemDetail(userId, itemId) {
  const studentId = getStudentId(userId);

  const item = db.prepare(`
    SELECT mi.*, u.full_name AS seller_name, s.student_code AS seller_code,
           u.phone AS seller_phone,
           r.room_number AS seller_room, b.name AS seller_building
    FROM marketplace_items mi
    JOIN students s ON mi.seller_id = s.student_id
    JOIN users u ON s.user_id = u.user_id
    LEFT JOIN contracts c_room ON c_room.contract_id = (
      SELECT c2.contract_id
      FROM contracts c2
      WHERE c2.student_id = s.student_id AND c2.status = 'active'
      ORDER BY c2.contract_id DESC
      LIMIT 1
    )
    LEFT JOIN rooms r ON c_room.room_id = r.room_id
    LEFT JOIN buildings b ON r.building_id = b.building_id
    WHERE mi.item_id = ?
  `).get(itemId);

  if (!item) throw new Error("Không tìm thấy bài đăng");

  // Kiểm tra xem người xem đã quan tâm chưa
  const myInterest = db.prepare(
    "SELECT * FROM marketplace_interests WHERE item_id = ? AND buyer_id = ?"
  ).get(itemId, studentId);

  item.my_interest = myInterest || null;
  item.is_mine = item.seller_id === studentId;

  const canView =
    item.is_mine ||
    item.status === "approved" ||
    (item.status === "sold" && (item.buyer_id === studentId || myInterest));
  if (!canView) throw new Error("Bạn không có quyền xem bài đăng này");

  const canViewSellerPhone =
    item.is_mine ||
    (item.status === "approved" && myInterest) ||
    (item.status === "sold" && item.buyer_id === studentId);
  if (!canViewSellerPhone) {
    item.seller_phone = null;
  }

  return item;
}

// ─── Sinh viên: xem bài đăng của mình ────────────────────────────────────────
function getMyItems(userId) {
  const studentId = getStudentId(userId);
  return db.prepare(
    `SELECT mi.*,
       (SELECT COUNT(*) FROM marketplace_interests WHERE item_id = mi.item_id AND status = 'pending') AS interest_count
     FROM marketplace_items mi
     WHERE mi.seller_id = ? ORDER BY mi.created_at DESC`
  ).all(studentId);
}

// ─── Sinh viên: đăng bài bán đồ ─────────────────────────────────────────────
function createItem(userId, { title, description, price, condition, category, images }) {
  if (!title?.trim()) throw new Error("Tiêu đề không được để trống");
  const studentId = getStudentId(userId);
  const validConditions = ["new","good","used","worn"];
  const validCategories = ["electronics","furniture","books","clothing","other"];
  if (!validConditions.includes(condition)) throw new Error("Tình trạng không hợp lệ");
  if (!validCategories.includes(category)) throw new Error("Danh mục không hợp lệ");

  const imagesJson = normalizeImages(images);

  const r = db.prepare(
    `INSERT INTO marketplace_items (seller_id, title, description, price, condition, category, images)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(studentId, title.trim(), description||null, Number(price)||0, condition, category, imagesJson);
  return { item_id: r.lastInsertRowid };
}

// ─── Sinh viên: sửa bài (chỉ khi pending) ────────────────────────────────────
function updateItem(userId, itemId, { title, description, price, condition, category, images }) {
  const studentId = getStudentId(userId);
  const item = db.prepare("SELECT * FROM marketplace_items WHERE item_id = ? AND seller_id = ?").get(itemId, studentId);
  if (!item) throw new Error("Không tìm thấy bài đăng");
  if (item.status !== "pending") throw new Error("Chỉ sửa được bài đang chờ duyệt");
  const imagesJson = images === undefined ? item.images : normalizeImages(images);
  const nextPrice = price === undefined || price === null || price === "" ? item.price : Number(price);
  db.prepare(
    `UPDATE marketplace_items SET title=?, description=?, price=?, condition=?, category=?, images=?
     WHERE item_id=?`
  ).run(title||item.title, description??item.description, Number.isNaN(nextPrice) ? item.price : nextPrice, condition||item.condition, category||item.category, imagesJson, itemId);
  return { success: true };
}

// ─── Sinh viên: xóa bài ──────────────────────────────────────────────────────
function deleteItem(userId, itemId) {
  const studentId = getStudentId(userId);
  const item = db.prepare("SELECT * FROM marketplace_items WHERE item_id = ? AND seller_id = ?").get(itemId, studentId);
  if (!item) throw new Error("Không tìm thấy bài đăng");
  if (!["pending","approved","rejected"].includes(item.status)) throw new Error("Không thể xóa bài này");
  db.prepare("DELETE FROM marketplace_items WHERE item_id = ?").run(itemId);
  return { success: true };
}

// ─── Sinh viên: đăng ký quan tâm / muốn mua ──────────────────────────────────
function expressInterest(userId, itemId, { message }) {
  const studentId = getStudentId(userId);
  const item = db.prepare("SELECT * FROM marketplace_items WHERE item_id = ?").get(itemId);
  if (!item) throw new Error("Không tìm thấy bài đăng");
  if (item.status !== "approved") throw new Error("Bài đăng không còn khả dụng");
  if (item.seller_id === studentId) throw new Error("Bạn không thể đăng ký mua đồ của chính mình");
  if (db.prepare("SELECT 1 FROM marketplace_interests WHERE item_id=? AND buyer_id=?").get(itemId, studentId))
    throw new Error("Bạn đã bày tỏ quan tâm với bài này rồi");

  const r = db.prepare(
    "INSERT INTO marketplace_interests (item_id, buyer_id, message) VALUES (?, ?, ?)"
  ).run(itemId, studentId, message||null);

  // ─── Gửi thông báo cho người bán kèm thông tin liên hệ người mua ──────────
  const buyerInfo = getStudentContactInfo(studentId);
  const sellerUserId = getStudentUserId(item.seller_id);

  if (sellerUserId && buyerInfo) {
    const roomInfo = buyerInfo.building_name && buyerInfo.room_number
      ? ` | Phòng ${buyerInfo.building_name}-${buyerInfo.room_number}`
      : "";
    const phoneInfo = buyerInfo.phone ? ` | SĐT: ${buyerInfo.phone}` : "";

    notificationService.create({
      user_id: sellerUserId,
      title: `Có người muốn mua "${item.title}"`,
      content: `${buyerInfo.full_name} (${buyerInfo.student_code})${roomInfo}${phoneInfo} — Lời nhắn: "${message || 'Mình quan tâm đồ này!'}"`,
      type: "marketplace",
      link: `/student/marketplace?tab=mine&item=${item.item_id}`,
    });
  }

  const sellerInfo = getStudentContactInfo(item.seller_id);
  return {
    interest_id: r.lastInsertRowid,
    seller_contact: sellerInfo
      ? {
          full_name: sellerInfo.full_name,
          phone: sellerInfo.phone,
          building_name: sellerInfo.building_name,
          room_number: sellerInfo.room_number,
        }
      : null,
  };
}

// ─── Seller: xem danh sách người quan tâm ────────────────────────────────────
function getItemInterests(userId, itemId) {
  const studentId = getStudentId(userId);
  const item = db.prepare("SELECT * FROM marketplace_items WHERE item_id = ? AND seller_id = ?").get(itemId, studentId);
  if (!item) throw new Error("Không tìm thấy bài đăng hoặc không có quyền");
  return db.prepare(
    `SELECT mi.*, u.full_name, s.student_code, u.phone, u.email,
            c.room_id, r.room_number, b.name AS building_name
     FROM marketplace_interests mi
     JOIN students s ON mi.buyer_id = s.student_id
     JOIN users u ON s.user_id = u.user_id
     LEFT JOIN contracts c ON c.student_id = s.student_id AND c.status = 'active'
     LEFT JOIN rooms r ON c.room_id = r.room_id
     LEFT JOIN buildings b ON r.building_id = b.building_id
     WHERE mi.item_id = ? ORDER BY mi.created_at DESC`
  ).all(itemId);
}

// ─── Seller: xác nhận bán thành công ─────────────────────────────────────────
function confirmSale(userId, itemId, { buyer_interest_id }) {
  const studentId = getStudentId(userId);
  const item = db.prepare("SELECT * FROM marketplace_items WHERE item_id = ? AND seller_id = ?").get(itemId, studentId);
  if (!item) throw new Error("Không tìm thấy bài đăng");
  if (item.status !== "approved") throw new Error("Bài đăng không ở trạng thái hợp lệ");
  const interest = db.prepare("SELECT * FROM marketplace_interests WHERE interest_id = ? AND item_id = ?").get(buyer_interest_id, itemId);
  if (!interest) throw new Error("Không tìm thấy người mua");
  if (interest.status !== "pending") throw new Error("Chỉ có thể chốt người mua đang chờ");

  const rejectedInterests = db.prepare(
    "SELECT buyer_id FROM marketplace_interests WHERE item_id = ? AND interest_id != ? AND status = 'pending'"
  ).all(itemId, buyer_interest_id);

  db.transaction(() => {
    db.prepare("UPDATE marketplace_items SET status='sold', buyer_id=?, sold_at=datetime('now','localtime') WHERE item_id=?")
      .run(interest.buyer_id, itemId);
    db.prepare("UPDATE marketplace_interests SET status='accepted' WHERE interest_id=?").run(buyer_interest_id);
    db.prepare("UPDATE marketplace_interests SET status='rejected' WHERE item_id=? AND interest_id != ? AND status = 'pending'").run(itemId, buyer_interest_id);
  })();

  // ─── Thông báo cho người mua được chọn ──────────────────────────────────────
  const buyerUserId = getStudentUserId(interest.buyer_id);
  const sellerInfo = getStudentContactInfo(studentId);
  if (buyerUserId && sellerInfo) {
    const roomInfo = sellerInfo.building_name && sellerInfo.room_number
      ? ` Phòng ${sellerInfo.building_name}-${sellerInfo.room_number}`
      : "";
    const phoneInfo = sellerInfo.phone ? ` SĐT: ${sellerInfo.phone}` : "";

    notificationService.create({
      user_id: buyerUserId,
      title: `Bạn đã được chọn mua "${item.title}"`,
      content: `Người bán ${sellerInfo.full_name} đã xác nhận bán cho bạn. Liên hệ:${roomInfo}${phoneInfo}. Hãy liên lạc để nhận đồ nhé!`,
      type: "marketplace",
      link: `/student/marketplace?item=${item.item_id}`,
    });
  }

  // ─── Thông báo cho những người bị từ chối ───────────────────────────────────
  rejectedInterests.forEach((ri) => {
    const uid = getStudentUserId(ri.buyer_id);
    if (uid) {
      notificationService.create({
        user_id: uid,
        title: `Bài đăng "${item.title}" đã được bán`,
        content: "Rất tiếc, người bán đã chọn người khác. Bạn có thể tìm đồ dùng khác trên Siêu thị KTX.",
        type: "marketplace",
        link: `/student/marketplace?item=${item.item_id}`,
      });
    }
  });

  return { success: true };
}

// ─── Admin: xem tất cả bài đăng ──────────────────────────────────────────────
function getAllItems({ status } = {}) {
  let q = `SELECT mi.*, u.full_name AS seller_name, s.student_code AS seller_code
           FROM marketplace_items mi
           JOIN students s ON mi.seller_id = s.student_id
           JOIN users u ON s.user_id = u.user_id`;
  const params = [];
  if (status) { q += " WHERE mi.status = ?"; params.push(status); }
  q += " ORDER BY mi.created_at DESC";
  return db.prepare(q).all(...params);
}

// ─── Admin: duyệt bài đăng ───────────────────────────────────────────────────
function approveItem(managerId, itemId) {
  const item = db.prepare("SELECT * FROM marketplace_items WHERE item_id = ?").get(itemId);
  if (!item) throw new Error("Không tìm thấy bài đăng");
  if (item.status !== "pending") throw new Error("Bài đăng đã được xử lý");
  const manager = db.prepare("SELECT manager_id FROM managers WHERE user_id = ?").get(managerId);
  const seller = db.prepare("SELECT s.student_id, u.user_id FROM students s JOIN users u ON s.user_id = u.user_id WHERE s.student_id = ?").get(item.seller_id);
  db.prepare("UPDATE marketplace_items SET status='approved', approved_at=datetime('now','localtime'), approved_by=? WHERE item_id=?")
    .run(manager?.manager_id||null, itemId);
  db.prepare("INSERT INTO notifications (user_id, title, content, type) VALUES (?,?,?,'marketplace')")
    .run(seller.user_id, "Bài đăng được duyệt", `Bài đăng "${item.title}" đã được duyệt và hiển thị trên Siêu thị KTX.`);
  return { success: true };
}

// ─── Admin: từ chối bài đăng ─────────────────────────────────────────────────
function rejectItem(managerId, itemId, { reject_reason }) {
  const item = db.prepare("SELECT * FROM marketplace_items WHERE item_id = ?").get(itemId);
  if (!item) throw new Error("Không tìm thấy bài đăng");
  if (item.status !== "pending") throw new Error("Bài đăng đã được xử lý");
  const manager = db.prepare("SELECT manager_id FROM managers WHERE user_id = ?").get(managerId);
  const seller = db.prepare("SELECT s.student_id, u.user_id FROM students s JOIN users u ON s.user_id = u.user_id WHERE s.student_id = ?").get(item.seller_id);
  db.prepare("UPDATE marketplace_items SET status='rejected', reject_reason=? WHERE item_id=?")
    .run(reject_reason||null, itemId);
  db.prepare("INSERT INTO notifications (user_id, title, content, type) VALUES (?,?,?,'marketplace')")
    .run(seller.user_id, "Bài đăng bị từ chối", reject_reason || `Bài đăng "${item.title}" đã bị từ chối.`);
  return { success: true };
}

// ─── Admin: ẩn/xóa bài đăng ──────────────────────────────────────────────────
function hideItem(managerId, itemId) {
  const item = db.prepare("SELECT * FROM marketplace_items WHERE item_id = ?").get(itemId);
  if (!item) throw new Error("Không tìm thấy bài đăng");
  db.prepare("UPDATE marketplace_items SET status='hidden' WHERE item_id=?").run(itemId);
  return { success: true };
}

module.exports = {
  getApprovedItems, getItemDetail, getMyItems, createItem, updateItem, deleteItem,
  expressInterest, getItemInterests, confirmSale,
  getAllItems, approveItem, rejectItem, hideItem,
};
