-- =============================================================
-- SCHEMA DATABASE - HỆ THỐNG QUẢN LÝ KÝ TÚC XÁ
-- =============================================================
-- Sử dụng SQLite. Tất cả bảng dùng IF NOT EXISTS để an toàn khi chạy lại.

-- 1. Bảng users: Tài khoản đăng nhập (sinh viên + quản lý)
CREATE TABLE IF NOT EXISTS users (
  user_id     INTEGER PRIMARY KEY AUTOINCREMENT,
  username    TEXT NOT NULL UNIQUE,
  password    TEXT NOT NULL,
  full_name   TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  phone       TEXT,
  birth_date  TEXT,
  avatar      TEXT,
  is_active   INTEGER NOT NULL DEFAULT 1,  -- 1 = hoạt động, 0 = bị khóa
  gender      TEXT,
  date_joined TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  user_type   TEXT NOT NULL CHECK(user_type IN ('student', 'manager')),
  last_login  TEXT,
  -- Dùng cho tính năng quên mật khẩu
  otp_code    TEXT,
  otp_expires TEXT
);

-- 2. Bảng students: Hồ sơ sinh viên chi tiết
CREATE TABLE IF NOT EXISTS students (
  student_id        INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id           INTEGER NOT NULL UNIQUE REFERENCES users(user_id) ON DELETE CASCADE,
  student_code      TEXT NOT NULL UNIQUE,
  class_name        TEXT,
  department        TEXT,
  intake            TEXT,
  cccd              TEXT,
  ethnicity         TEXT,
  personal_email    TEXT,
  permanent_address TEXT,
  nationality       TEXT DEFAULT 'Việt Nam',
  priority_group    TEXT
);

-- 3. Bảng managers: Hồ sơ nhân viên quản lý
CREATE TABLE IF NOT EXISTS managers (
  manager_id     INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id        INTEGER NOT NULL UNIQUE REFERENCES users(user_id) ON DELETE CASCADE,
  employee_code  TEXT NOT NULL UNIQUE,
  role           TEXT DEFAULT 'Quản lý',
  personal_email TEXT,
  cccd           TEXT
);

-- 4. Bảng relatives: Người thân / người bảo hộ sinh viên
CREATE TABLE IF NOT EXISTS relatives (
  relative_id  INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id   INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  full_name    TEXT NOT NULL,
  relationship TEXT,
  phone        TEXT,
  address      TEXT
);

-- 5. Bảng buildings: Tòa nhà trong ký túc xá
CREATE TABLE IF NOT EXISTS buildings (
  building_id  INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT NOT NULL UNIQUE,
  total_floors INTEGER DEFAULT 0
);

-- 6. Bảng rooms: Phòng ở trong từng tòa nhà
CREATE TABLE IF NOT EXISTS rooms (
  room_id           INTEGER PRIMARY KEY AUTOINCREMENT,
  room_number       TEXT NOT NULL,
  kind_of_room      TEXT DEFAULT 'Thường',
  capacity          INTEGER NOT NULL DEFAULT 8,
  current_occupancy INTEGER NOT NULL DEFAULT 0,
  price             REAL NOT NULL DEFAULT 0,
  status            TEXT NOT NULL DEFAULT 'available'
                    CHECK(status IN ('available', 'full', 'maintenance')),
  building_id       INTEGER NOT NULL REFERENCES buildings(building_id) ON DELETE CASCADE,
  gender            TEXT DEFAULT 'Nam' CHECK(gender IN ('Nam', 'Nữ')),
  toilet_count      INTEGER NOT NULL DEFAULT 1,
  has_aircon        INTEGER NOT NULL DEFAULT 1,
  has_water_heater  INTEGER NOT NULL DEFAULT 1,
  UNIQUE(room_number, building_id)
);

-- 7. Bảng registration_periods: Kỳ đăng ký phòng
CREATE TABLE IF NOT EXISTS registration_periods (
  period_id    INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT NOT NULL,
  started_date TEXT NOT NULL,
  end_date     TEXT NOT NULL,
  open_date    TEXT NOT NULL,
  close_date   TEXT NOT NULL,
  is_active    INTEGER NOT NULL DEFAULT 1
);

-- 8. Bảng waitlists: Đơn đăng ký (phòng mới / chuyển phòng / trả phòng / gia hạn)
CREATE TABLE IF NOT EXISTS waitlists (
  waitlist_id     INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id      INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  request_type    TEXT NOT NULL CHECK(request_type IN ('register', 'change', 'leave', 'extend')),
  status          TEXT NOT NULL DEFAULT 'pending'
                  CHECK(status IN ('pending', 'approved', 'rejected', 'cancelled')),
  desired_room_id INTEGER REFERENCES rooms(room_id),
  reason          TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  processed_at    TEXT,
  note            TEXT,                          -- Ghi chú của quản lý khi xử lý
  period_id       INTEGER REFERENCES registration_periods(period_id)
);

-- 9. Bảng contracts: Hợp đồng thuê phòng
CREATE TABLE IF NOT EXISTS contracts (
  contract_id    INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id     INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  room_id        INTEGER NOT NULL REFERENCES rooms(room_id),
  created_date   TEXT NOT NULL DEFAULT (date('now', 'localtime')),
  status         TEXT NOT NULL DEFAULT 'active'
                 CHECK(status IN ('pending_payment', 'active', 'expired', 'cancelled')),
  deposit_amount REAL DEFAULT 0,
  period_id      INTEGER REFERENCES registration_periods(period_id)
);

-- 10. Bảng bills: Hóa đơn (tiền phòng + điện nước + phí thẻ + phí gửi xe)
CREATE TABLE IF NOT EXISTS bills (
  bill_id        INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id     INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  contract_id    INTEGER REFERENCES contracts(contract_id),
  title          TEXT NOT NULL,
  type           TEXT NOT NULL CHECK(type IN ('room', 'utility', 'card_fee', 'parking')),
  total_amount   REAL NOT NULL DEFAULT 0,
  created_date   TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  deadline_date  TEXT,
  payment_status TEXT NOT NULL DEFAULT 'unpaid'
                 CHECK(payment_status IN ('unpaid', 'paid')),
  payment_method TEXT,
  payment_date   TEXT
);

-- 11. Bảng utility_readings: Chỉ số điện nước hàng tháng
CREATE TABLE IF NOT EXISTS utility_readings (
  reading_id          INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id             INTEGER NOT NULL REFERENCES rooms(room_id) ON DELETE CASCADE,
  bill_id             INTEGER REFERENCES bills(bill_id),
  month               INTEGER NOT NULL,
  year                INTEGER NOT NULL,
  electric_unit_price REAL DEFAULT 2877,
  electric_old        INTEGER DEFAULT 0,
  electric_new        INTEGER DEFAULT 0,
  water_unit_price    REAL DEFAULT 25000,
  water_old           INTEGER DEFAULT 0,
  water_new           INTEGER DEFAULT 0,
  confirmed_by        INTEGER REFERENCES managers(manager_id),
  UNIQUE(room_id, month, year)
);

-- 12. Bảng incident_reports: Báo cáo sự cố từ sinh viên
CREATE TABLE IF NOT EXISTS incident_reports (
  report_id   INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id     INTEGER REFERENCES rooms(room_id),
  reporter_id INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  description TEXT,
  image_url   TEXT,
  status      TEXT NOT NULL DEFAULT 'new'
              CHECK(status IN ('new', 'processing', 'resolved')),
  created_at  TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  resolved_at TEXT,
  cost        REAL DEFAULT 0,
  handle_id   INTEGER REFERENCES managers(manager_id),
  manager_note TEXT
);

-- 13. Bảng asset_types: Loại tài sản / vật tư
-- scope = 'room'     → đồ dùng chung cả phòng (điều hòa, đèn, bồn cầu...)
-- scope = 'personal' → đồ cá nhân gán riêng cho từng sinh viên (giường, tủ cá nhân)
CREATE TABLE IF NOT EXISTS asset_types (
  type_id        INTEGER PRIMARY KEY AUTOINCREMENT,
  name           TEXT NOT NULL UNIQUE,
  unit           TEXT DEFAULT 'Cái',
  price          REAL DEFAULT 0,
  total_quantity INTEGER DEFAULT 0,
  stock_quantity INTEGER DEFAULT 0,
  description    TEXT,
  scope          TEXT NOT NULL DEFAULT 'room'
                 CHECK(scope IN ('room', 'personal')),
  per_resident_quantity INTEGER NOT NULL DEFAULT 0
                 CHECK(per_resident_quantity >= 0)
);

-- 14. Bảng room_assets: Vật tư CHUNG gán vào phòng
CREATE TABLE IF NOT EXISTS room_assets (
  asset_id      INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id       INTEGER NOT NULL REFERENCES rooms(room_id) ON DELETE CASCADE,
  type_id       INTEGER NOT NULL REFERENCES asset_types(type_id) ON DELETE CASCADE,
  quantity      INTEGER NOT NULL DEFAULT 1,
  condition     TEXT DEFAULT 'good'
                CHECK(condition IN ('good', 'minor_damage', 'broken')),
  assigned_date TEXT NOT NULL DEFAULT (date('now', 'localtime'))
);

-- 14b. Bảng personal_assets: Vật tư CÁ NHÂN gán cho từng sinh viên
CREATE TABLE IF NOT EXISTS personal_assets (
  personal_asset_id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id        INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  room_id           INTEGER NOT NULL REFERENCES rooms(room_id),          -- phòng hiện tại khi gán
  type_id           INTEGER NOT NULL REFERENCES asset_types(type_id) ON DELETE CASCADE,
  asset_unit_id     INTEGER REFERENCES personal_asset_units(asset_unit_id),
  quantity          INTEGER NOT NULL DEFAULT 1,
  condition         TEXT DEFAULT 'good'
                    CHECK(condition IN ('good', 'minor_damage', 'broken')),
  assigned_date     TEXT NOT NULL DEFAULT (date('now', 'localtime')),
  returned_date     TEXT,                                                 -- NULL nếu chưa trả
  note              TEXT
);

-- 14c. Bảng personal_asset_units: từng đơn vị vật tư cá nhân vật lý
-- home_room_id là phòng chủ quản; sinh viên đang giữ được xác định qua personal_assets chưa trả.
CREATE TABLE IF NOT EXISTS personal_asset_units (
  asset_unit_id INTEGER PRIMARY KEY AUTOINCREMENT,
  type_id       INTEGER NOT NULL REFERENCES asset_types(type_id) ON DELETE CASCADE,
  asset_code    TEXT NOT NULL UNIQUE,
  home_room_id  INTEGER REFERENCES rooms(room_id),
  status        TEXT NOT NULL DEFAULT 'in_stock'
                CHECK(status IN ('in_stock', 'available', 'assigned', 'maintenance', 'retired')),
  condition     TEXT NOT NULL DEFAULT 'good'
                CHECK(condition IN ('good', 'minor_damage', 'broken')),
  allocated_at  TEXT,
  last_assigned_at TEXT,
  note          TEXT
);

-- 15. Bảng chat_channels: Kênh chat cộng đồng
CREATE TABLE IF NOT EXISTS chat_channels (
  channel_id  INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL UNIQUE,
  type        TEXT DEFAULT 'general' CHECK(type IN ('room', 'floor', 'general')),
  related_id  INTEGER,
  created_at  TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 16. Bảng channel_members: Thành viên của kênh chat
CREATE TABLE IF NOT EXISTS channel_members (
  cm_id      INTEGER PRIMARY KEY AUTOINCREMENT,
  channel_id INTEGER NOT NULL REFERENCES chat_channels(channel_id) ON DELETE CASCADE,
  user_id    INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  joined_at  TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  UNIQUE(channel_id, user_id)
);

-- 17. Bảng messages: Tin nhắn trong kênh chat
CREATE TABLE IF NOT EXISTS messages (
  message_id     INTEGER PRIMARY KEY AUTOINCREMENT,
  channel_id     INTEGER NOT NULL REFERENCES chat_channels(channel_id) ON DELETE CASCADE,
  sender_id      INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  content        TEXT NOT NULL,
  message_type   TEXT DEFAULT 'text' CHECK(message_type IN ('text', 'image', 'file')),
  attachment_url TEXT,
  sent_at        TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  is_flagged     INTEGER NOT NULL DEFAULT 0,
  is_deleted     INTEGER NOT NULL DEFAULT 0   -- Tin nhắn bị xóa bởi quản lý
);

-- 18. Bảng message_reports: Báo cáo tin nhắn vi phạm
CREATE TABLE IF NOT EXISTS message_reports (
  mreport_id  INTEGER PRIMARY KEY AUTOINCREMENT,
  message_id  INTEGER NOT NULL REFERENCES messages(message_id) ON DELETE CASCADE,
  reporter_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  reason      TEXT,
  status      TEXT NOT NULL DEFAULT 'pending'
              CHECK(status IN ('pending', 'resolved')),
  created_at  TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 19. Bảng notifications: Thông báo nghiệp vụ cho từng người dùng
CREATE TABLE IF NOT EXISTS notifications (
  notification_id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id         INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  content         TEXT,
  type            TEXT DEFAULT 'system',
  link            TEXT,
  read_at         TEXT,
  created_at      TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- =============================================================
-- INDEX để tăng tốc truy vấn phổ biến
-- =============================================================
CREATE INDEX IF NOT EXISTS idx_students_user ON students(user_id);
CREATE INDEX IF NOT EXISTS idx_managers_user ON managers(user_id);
CREATE INDEX IF NOT EXISTS idx_rooms_building ON rooms(building_id);
CREATE INDEX IF NOT EXISTS idx_waitlists_student ON waitlists(student_id);
CREATE INDEX IF NOT EXISTS idx_contracts_student ON contracts(student_id);
CREATE INDEX IF NOT EXISTS idx_bills_student ON bills(student_id);
CREATE INDEX IF NOT EXISTS idx_messages_channel ON messages(channel_id);
CREATE INDEX IF NOT EXISTS idx_channel_members_user ON channel_members(user_id);
CREATE INDEX IF NOT EXISTS idx_incidents_reporter ON incident_reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_room_assets_room ON room_assets(room_id);
CREATE INDEX IF NOT EXISTS idx_personal_assets_student ON personal_assets(student_id);
CREATE INDEX IF NOT EXISTS idx_personal_assets_room ON personal_assets(room_id);
CREATE INDEX IF NOT EXISTS idx_personal_asset_units_room ON personal_asset_units(home_room_id);
CREATE INDEX IF NOT EXISTS idx_personal_asset_units_type_status ON personal_asset_units(type_id, status);


-- =============================================================
-- 20. Bảng student_cards: Thẻ nội trú của sinh viên
-- =============================================================
CREATE TABLE IF NOT EXISTS student_cards (
  card_id      INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id   INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  card_number  TEXT NOT NULL UNIQUE,              -- Số thẻ (tự sinh hoặc admin cấp)
  issued_date  TEXT NOT NULL DEFAULT (date('now','localtime')),
  expiry_date  TEXT,                              -- Ngày hết hạn (= end_date hợp đồng)
  status       TEXT NOT NULL DEFAULT 'active'
               CHECK(status IN ('active', 'locked', 'expired', 'replaced')),
  replaced_by  INTEGER REFERENCES student_cards(card_id),  -- Thẻ mới thay thế thẻ này
  note         TEXT
);

-- 21. Bảng card_requests: Yêu cầu cấp lại thẻ
CREATE TABLE IF NOT EXISTS card_requests (
  request_id   INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id   INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  reason       TEXT NOT NULL,                     -- Lý do: mất thẻ, hỏng thẻ...
  status       TEXT NOT NULL DEFAULT 'pending'
               CHECK(status IN ('pending', 'approved', 'rejected')),
  fee_amount   REAL DEFAULT 0,                    -- Phí cấp lại (admin nhập khi duyệt)
  bill_id      INTEGER REFERENCES bills(bill_id), -- Hóa đơn phí cấp lại
  created_at   TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  processed_at TEXT,
  processed_by INTEGER REFERENCES managers(manager_id),
  manager_note TEXT
);

-- 22. Bảng parking_registrations: Đăng ký gửi xe
CREATE TABLE IF NOT EXISTS parking_registrations (
  parking_id     INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id     INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  license_plate  TEXT NOT NULL,                   -- Biển số xe
  vehicle_type   TEXT NOT NULL
                 CHECK(vehicle_type IN ('Xe máy', 'Xe đạp', 'Xe điện')),
  color          TEXT,                            -- Màu xe
  brand          TEXT,                            -- Hãng xe
  reason         TEXT,                            -- Lý do đăng ký
  status         TEXT NOT NULL DEFAULT 'pending'
                 CHECK(status IN ('pending', 'pending_payment', 'active', 'expired', 'rejected', 'cancelled')),
  valid_from     TEXT,                            -- Ngày bắt đầu (sau khi duyệt)
  valid_until    TEXT,                            -- Ngày hết hạn vé
  monthly_fee    REAL NOT NULL DEFAULT 50000,     -- Phí/tháng (mặc định 50.000đ)
  bill_id        INTEGER REFERENCES bills(bill_id),
  created_at     TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  processed_at   TEXT,
  processed_by   INTEGER REFERENCES managers(manager_id),
  note           TEXT                             -- Ghi chú admin
);

-- 23. Bảng parking_logs: Lịch sử ra vào bãi xe
CREATE TABLE IF NOT EXISTS parking_logs (
  log_id     INTEGER PRIMARY KEY AUTOINCREMENT,
  parking_id INTEGER NOT NULL REFERENCES parking_registrations(parking_id) ON DELETE CASCADE,
  action     TEXT NOT NULL CHECK(action IN ('enter', 'exit')),
  logged_at  TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  note       TEXT
);

-- 24. Bảng marketplace_items: Bài đăng bán/tặng đồ trên Siêu thị KTX
CREATE TABLE IF NOT EXISTS marketplace_items (
  item_id       INTEGER PRIMARY KEY AUTOINCREMENT,
  seller_id     INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  title         TEXT NOT NULL,
  description   TEXT,
  price         REAL NOT NULL DEFAULT 0,          -- 0 = cho tặng miễn phí
  condition     TEXT NOT NULL DEFAULT 'good'
                CHECK(condition IN ('new', 'good', 'used', 'worn')),
  category      TEXT NOT NULL DEFAULT 'other'
                CHECK(category IN ('electronics', 'furniture', 'books', 'clothing', 'other')),
  images        TEXT,                             -- JSON array chuỗi base64 ảnh
  status        TEXT NOT NULL DEFAULT 'pending'
                CHECK(status IN ('pending', 'approved', 'rejected', 'sold', 'hidden')),
  buyer_id      INTEGER REFERENCES students(student_id),
  created_at    TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  approved_at   TEXT,
  approved_by   INTEGER REFERENCES managers(manager_id),
  sold_at       TEXT,
  reject_reason TEXT
);

-- 25. Bảng marketplace_interests: Sinh viên quan tâm / đăng ký mua đồ
CREATE TABLE IF NOT EXISTS marketplace_interests (
  interest_id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id     INTEGER NOT NULL REFERENCES marketplace_items(item_id) ON DELETE CASCADE,
  buyer_id    INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
  message     TEXT,                               -- Tin nhắn gửi người bán
  status      TEXT NOT NULL DEFAULT 'pending'
              CHECK(status IN ('pending', 'accepted', 'rejected')),
  created_at  TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  UNIQUE(item_id, buyer_id)
);

-- =============================================================
-- INDEX bổ sung cho các bảng mới
-- =============================================================
CREATE UNIQUE INDEX IF NOT EXISTS idx_student_cards_one_active
  ON student_cards(student_id)
  WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_student_cards_student ON student_cards(student_id);
CREATE INDEX IF NOT EXISTS idx_card_requests_student ON card_requests(student_id);
CREATE INDEX IF NOT EXISTS idx_parking_student ON parking_registrations(student_id);
CREATE INDEX IF NOT EXISTS idx_parking_logs_parking ON parking_logs(parking_id);
CREATE INDEX IF NOT EXISTS idx_marketplace_seller ON marketplace_items(seller_id);
CREATE INDEX IF NOT EXISTS idx_marketplace_status ON marketplace_items(status);
CREATE INDEX IF NOT EXISTS idx_marketplace_interests_item ON marketplace_interests(item_id);
