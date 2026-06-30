/**
 * Seed data for development.
 * Run: npm run seed
 *
 * The dataset is organized around demo personas so seeded workflows stay valid.
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const { initDatabase, saveDB } = require('../config/database');
const bcrypt = require('bcryptjs');

const DEFAULT_PASSWORD = 'password123';
const DEFAULT_PASS_HASH = bcrypt.hashSync(DEFAULT_PASSWORD, 10);
const YENDUNG_PASS_HASH = bcrypt.hashSync('123456', 10);

const ELECTRIC_UNIT_PRICE = 2877;
const WATER_UNIT_PRICE = 25000;
const PARKING_MONTHLY_FEE = 50000;

const BUILDING_NAMES = ['B1', 'B3', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10', 'B13'];
const FLOORS_PER_BUILDING = 4;
const ROOMS_PER_FLOOR = 12;

const ROOM_TYPES = {
  6: { capacity: 6, price: 6540000, total: 28, toilet_count: 1 },
  8: { capacity: 8, price: 4620000, total: 154, toilet_count: 1 },
  10: { capacity: 10, price: 3540000, total: 100, toilet_count: 2 },
  12: { capacity: 12, price: 3200000, total: 150, toilet_count: 2 },
};

const ROOM_TYPE_PATTERN = [8, 12, 10, 8, 12, 10, 8, 12, 10, 8, 12, 6, 8, 12, 10, 12];
const GENDER_PATTERN = ['Nam', 'Nam', 'Nam', 'Nữ', 'Nam', 'Nữ', 'Nam', 'Nữ', 'Nam', 'Nữ'];

const STUDENT_PROFILES = [
  ['sv001', 'Phạm Văn Cường', 'Nam', '2003-01-10', 'CNTT-K67', 'Công nghệ Thông tin', 'K67', 'Hà Giang', 'Hộ nghèo'],
  ['sv002', 'Lê Thị Dung', 'Nữ', '2003-05-22', 'QTKD-K68', 'Quản trị Kinh doanh', 'K68', 'Cao Bằng', null],
  ['sv003', 'Hoàng Văn Em', 'Nam', '2002-09-14', 'CNTT-K69', 'Công nghệ Thông tin', 'K69', 'Bắc Kạn', 'Dân tộc thiểu số'],
  ['sv004', 'Ngô Thị Phương', 'Nữ', '2003-11-30', 'KT-K70', 'Kế toán', 'K70', 'Lạng Sơn', null],
  ['sv005', 'Đinh Văn Giáp', 'Nam', '2002-04-05', 'XD-K70', 'Xây dựng', 'K70', 'Tuyên Quang', 'Hộ cận nghèo'],
  ['sv006', 'Trần Văn Hùng', 'Nam', '2003-02-14', 'CNTT-K70', 'Công nghệ Thông tin', 'K70', 'Nghệ An', 'Hộ nghèo'],
  ['sv007', 'Nguyễn Thị Lan', 'Nữ', '2002-07-08', 'KT-K70', 'Kế toán', 'K70', 'Thanh Hóa', null],
  ['sv008', 'Lê Văn Mạnh', 'Nam', '2003-11-20', 'XD-K70', 'Xây dựng', 'K70', 'Phú Thọ', 'Dân tộc thiểu số'],
  ['sv009', 'Phạm Thị Ngọc', 'Nữ', '2002-04-30', 'QTKD-K69', 'Quản trị Kinh doanh', 'K69', 'Bắc Giang', null],
  ['sv010', 'Hoàng Văn Phong', 'Nam', '2003-09-03', 'CNTT-K70', 'Công nghệ Thông tin', 'K70', 'Yên Bái', 'Hộ cận nghèo'],
  ['sv011', 'Đỗ Thị Quỳnh', 'Nữ', '2004-01-17', 'KT-K71', 'Kế toán', 'K71', 'Điện Biên', 'Hộ nghèo'],
  ['sv012', 'Vũ Đức Rinh', 'Nam', '2003-06-25', 'CNTT-K70', 'Công nghệ Thông tin', 'K70', 'Sơn La', 'Dân tộc thiểu số'],
  ['sv013', 'Bùi Thị Sương', 'Nữ', '2002-12-09', 'QTKD-K70', 'Quản trị Kinh doanh', 'K70', 'Lai Châu', null],
  ['sv014', 'Trịnh Văn Tùng', 'Nam', '2003-08-14', 'XD-K71', 'Xây dựng', 'K71', 'Hà Tĩnh', null],
  ['sv015', 'Cao Thị Uyên', 'Nữ', '2004-03-28', 'CNTT-K71', 'Công nghệ Thông tin', 'K71', 'Quảng Bình', 'Hộ cận nghèo'],
  ['sv016', 'Nguyễn Minh Anh', 'Nam', '2003-10-02', 'CK-K70', 'Cơ khí', 'K70', 'Nam Định', null],
  ['sv017', 'Trần Thu Hà', 'Nữ', '2004-05-18', 'KT-K71', 'Kế toán', 'K71', 'Hải Dương', null],
  ['sv018', 'Phạm Quốc Bảo', 'Nam', '2002-02-21', 'ĐT-K69', 'Điện tử Viễn thông', 'K69', 'Hải Phòng', null],
  ['sv019', 'Lê Ngọc Mai', 'Nữ', '2003-12-12', 'CNTT-K70', 'Công nghệ Thông tin', 'K70', 'Thái Bình', 'Hộ nghèo'],
  ['sv020', 'Đặng Hải Nam', 'Nam', '2003-03-09', 'QTKD-K70', 'Quản trị Kinh doanh', 'K70', 'Ninh Bình', null],
  ['sv021', 'Vũ Thị Hạnh', 'Nữ', '2004-09-19', 'MKT-K71', 'Marketing', 'K71', 'Hưng Yên', null],
  ['sv022', 'Nguyễn Đức Long', 'Nam', '2002-08-06', 'CNTT-K69', 'Công nghệ Thông tin', 'K69', 'Bắc Ninh', null],
  ['sv023', 'Đinh Thảo Vy', 'Nữ', '2003-06-30', 'QTKD-K70', 'Quản trị Kinh doanh', 'K70', 'Vĩnh Phúc', 'Dân tộc thiểu số'],
  ['sv024', 'Bùi Quang Huy', 'Nam', '2004-11-04', 'XD-K71', 'Xây dựng', 'K71', 'Quảng Ninh', null],
  ['sv025', 'Lê Tuấn Kiệt', 'Nam', '2005-01-15', 'CNTT-K72', 'Công nghệ Thông tin', 'K72', 'Hà Nội', null],
  ['sv026', 'Nguyễn Khánh Linh', 'Nữ', '2005-02-25', 'KT-K72', 'Kế toán', 'K72', 'Hà Nam', 'Hộ cận nghèo'],
  ['sv027', 'Trương Minh Khang', 'Nam', '2005-04-11', 'CK-K72', 'Cơ khí', 'K72', 'Thái Nguyên', null],
  ['sv028', 'Hoàng Gia Hân', 'Nữ', '2005-07-07', 'MKT-K72', 'Marketing', 'K72', 'Bắc Giang', null],
  ['sv029', 'Mai Đức Tài', 'Nam', '2005-08-24', 'ĐT-K72', 'Điện tử Viễn thông', 'K72', 'Hòa Bình', 'Dân tộc thiểu số'],
  ['sv030', 'Phan Thu Trang', 'Nữ', '2005-10-01', 'QTKD-K72', 'Quản trị Kinh doanh', 'K72', 'Hải Phòng', null],
];

function formatRoomNumber(floor, index) {
  return `${floor}${String(index).padStart(2, '0')}`;
}

function getNextRoomType(remaining, patternState) {
  for (let i = 0; i < ROOM_TYPE_PATTERN.length; i += 1) {
    const capacity = ROOM_TYPE_PATTERN[patternState.index % ROOM_TYPE_PATTERN.length];
    patternState.index += 1;
    if (remaining[capacity] > 0) {
      remaining[capacity] -= 1;
      return ROOM_TYPES[capacity];
    }
  }

  const fallbackCapacity = Object.keys(remaining)
    .map(Number)
    .find((capacity) => remaining[capacity] > 0);

  if (!fallbackCapacity) {
    throw new Error('Room type allocation is exhausted before all rooms are created.');
  }

  remaining[fallbackCapacity] -= 1;
  return ROOM_TYPES[fallbackCapacity];
}

function createUtilityAmount(electricOld, electricNew, waterOld, waterNew) {
  return (electricNew - electricOld) * ELECTRIC_UNIT_PRICE + (waterNew - waterOld) * WATER_UNIT_PRICE;
}

function studentNumber(username) {
  return Number(username.replace('sv', ''));
}

function assertSeed(condition, message) {
  if (!condition) throw new Error(`Seed validation failed: ${message}`);
}

function validateSeed(db) {
  const admin = db.prepare("SELECT user_id FROM users WHERE username = 'yendung' AND user_type = 'manager'").get();
  const studentCount = db.prepare("SELECT COUNT(*) AS count FROM users WHERE username LIKE 'sv%' AND user_type = 'student'").get().count;
  const activeContractCount = db.prepare("SELECT COUNT(*) AS count FROM contracts WHERE status = 'active'").get().count;
  const missingActiveCards = db.prepare(`
    SELECT COUNT(*) AS count
    FROM card_requests cr
    WHERE cr.status = 'pending'
      AND NOT EXISTS (
        SELECT 1
        FROM student_cards sc
        WHERE sc.student_id = cr.student_id AND sc.status = 'active'
      )
  `).get().count;
  const occupancyMismatch = db.prepare(`
    SELECT COUNT(*) AS count
    FROM rooms r
    WHERE r.current_occupancy != (
      SELECT COUNT(*)
      FROM contracts c
      WHERE c.room_id = r.room_id AND c.status IN ('active', 'pending_payment')
    )
  `).get().count;
  const overdueUnpaid = db.prepare(`
    SELECT COUNT(*) AS count
    FROM bills
    WHERE payment_status = 'unpaid'
      AND deadline_date IS NOT NULL
      AND date(deadline_date) < date('now', 'localtime')
  `).get().count;
  const sv002Card = db.prepare(`
    SELECT sc.card_id
    FROM student_cards sc
    JOIN students s ON sc.student_id = s.student_id
    JOIN users u ON s.user_id = u.user_id
    WHERE u.username = 'sv002' AND sc.status = 'active'
  `).get();
  const blockedPersonaAssets = db.prepare(`
    SELECT COUNT(*) AS count
    FROM personal_assets pa
    JOIN students s ON pa.student_id = s.student_id
    JOIN users u ON s.user_id = u.user_id
    WHERE u.username IN ('sv006', 'sv007') AND pa.returned_date IS NULL
  `).get().count;

  assertSeed(!!admin, 'missing yendung manager account');
  assertSeed(studentCount === 30, `expected 30 students, received ${studentCount}`);
  assertSeed(activeContractCount === 22, `expected 22 active contracts, received ${activeContractCount}`);
  assertSeed(missingActiveCards === 0, 'a pending card request is missing an active card');
  assertSeed(occupancyMismatch === 0, 'room occupancy does not match contracts');
  assertSeed(overdueUnpaid === 0, 'there are overdue unpaid bills immediately after seed');
  assertSeed(!sv002Card, 'sv002 should not receive a card before paying the room bill');
  assertSeed(blockedPersonaAssets === 0, 'sv006/sv007 should have no active personal assets for demo approval flows');
}

async function seed() {
  const dbModule = require('../config/database');
  await initDatabase();
  const db = dbModule;

  console.log('Bắt đầu tạo dữ liệu mẫu KTX...');

  db.exec(`
    DELETE FROM message_reports;
    DELETE FROM messages;
    DELETE FROM channel_members;
    DELETE FROM chat_channels;
    DELETE FROM notifications;
    DELETE FROM marketplace_interests;
    DELETE FROM marketplace_items;
    DELETE FROM parking_logs;
    DELETE FROM parking_registrations;
    DELETE FROM card_requests;
    DELETE FROM student_cards;
    DELETE FROM personal_assets;
    DELETE FROM personal_asset_units;
    DELETE FROM room_assets;
    DELETE FROM asset_types;
    DELETE FROM incident_reports;
    DELETE FROM utility_readings;
    DELETE FROM bills;
    DELETE FROM contracts;
    DELETE FROM waitlists;
    DELETE FROM registration_periods;
    DELETE FROM rooms;
    DELETE FROM buildings;
    DELETE FROM relatives;
    DELETE FROM managers;
    DELETE FROM students;
    DELETE FROM users;
  `);

  const summary = db.transaction(() => {
    const insertUser = db.prepare(`
      INSERT INTO users (username, password, full_name, email, phone, birth_date, gender, user_type)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertManager = db.prepare(`
      INSERT INTO managers (user_id, employee_code, role, personal_email, cccd)
      VALUES (?, ?, ?, ?, ?)
    `);
    const insertStudent = db.prepare(`
      INSERT INTO students (
        user_id, student_code, class_name, department, intake, cccd,
        ethnicity, personal_email, permanent_address, nationality, priority_group
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertRelative = db.prepare(`
      INSERT INTO relatives (student_id, full_name, relationship, phone, address)
      VALUES (?, ?, ?, ?, ?)
    `);

    const userIds = new Map();
    const managerIds = new Map();
    const students = new Map();

    const createUser = ({ username, passwordHash, fullName, email, phone, birthDate, gender, userType }) => {
      const userId = insertUser.run(
        username,
        passwordHash,
        fullName,
        email,
        phone,
        birthDate,
        gender,
        userType
      ).lastInsertRowid;
      userIds.set(username, userId);
      return userId;
    };

    const createManager = (profile) => {
      const userId = createUser({
        username: profile.username,
        passwordHash: profile.passwordHash || DEFAULT_PASS_HASH,
        fullName: profile.fullName,
        email: profile.email,
        phone: profile.phone,
        birthDate: profile.birthDate,
        gender: profile.gender,
        userType: 'manager',
      });
      const managerId = insertManager.run(
        userId,
        profile.employeeCode,
        profile.role,
        profile.personalEmail,
        profile.cccd
      ).lastInsertRowid;
      managerIds.set(profile.username, managerId);
      return managerId;
    };

    createManager({
      username: 'admin01',
      fullName: 'Nguyễn Văn An',
      email: 'admin01@ktx.edu.vn',
      phone: '0901234567',
      birthDate: '1985-03-15',
      gender: 'Nam',
      employeeCode: 'NV001',
      role: 'Trưởng phòng',
      personalEmail: 'an.nguyen@gmail.com',
      cccd: '001234567890',
    });
    createManager({
      username: 'admin02',
      fullName: 'Trần Thị Bình',
      email: 'admin02@ktx.edu.vn',
      phone: '0912345678',
      birthDate: '1990-07-20',
      gender: 'Nữ',
      employeeCode: 'NV002',
      role: 'Nhân viên',
      personalEmail: 'binh.tran@gmail.com',
      cccd: '001234567891',
    });
    createManager({
      username: 'yendung',
      passwordHash: YENDUNG_PASS_HASH,
      fullName: 'Yến Dung',
      email: 'yendung@ktx.edu.vn',
      phone: '0987654321',
      birthDate: '1992-09-09',
      gender: 'Nữ',
      employeeCode: 'NV003',
      role: 'Quản lý',
      personalEmail: 'yendung.ktx@gmail.com',
      cccd: '001234567892',
    });

    STUDENT_PROFILES.forEach((profile, index) => {
      const [username, fullName, gender, birthDate, className, department, intake, address, priorityGroup] = profile;
      const sequence = String(index + 1).padStart(3, '0');
      const userId = createUser({
        username,
        passwordHash: DEFAULT_PASS_HASH,
        fullName,
        email: `${username}@student.edu.vn`,
        phone: `097${String(index + 1).padStart(7, '0')}`,
        birthDate,
        gender,
        userType: 'student',
      });
      const studentId = insertStudent.run(
        userId,
        `2026SV${sequence}`,
        className,
        department,
        intake,
        `0372${String(index + 1).padStart(8, '0')}`,
        priorityGroup === 'Dân tộc thiểu số' ? 'Tày' : 'Kinh',
        `${username}.personal@gmail.com`,
        address,
        'Việt Nam',
        priorityGroup
      ).lastInsertRowid;
      students.set(username, { studentId, userId, username, fullName, gender });
    });

    [
      ['sv001', 'Phạm Văn Đức', 'Bố', '0901111111', 'Hà Giang'],
      ['sv001', 'Nguyễn Thị Hoa', 'Mẹ', '0902222222', 'Hà Giang'],
      ['sv002', 'Lê Văn Minh', 'Bố', '0903333333', 'Cao Bằng'],
      ['sv003', 'Hoàng Thị Hạnh', 'Mẹ', '0904444444', 'Bắc Kạn'],
      ['sv006', 'Trần Văn Thắng', 'Bố', '0905555555', 'Nghệ An'],
      ['sv007', 'Nguyễn Thị Mai', 'Mẹ', '0906666666', 'Thanh Hóa'],
    ].forEach(([username, fullName, relationship, phone, address]) => {
      insertRelative.run(students.get(username).studentId, fullName, relationship, phone, address);
    });

    const buildingIds = new Map();
    const insertBuilding = db.prepare('INSERT INTO buildings (name, total_floors) VALUES (?, ?)');
    BUILDING_NAMES.forEach((name) => {
      const buildingId = insertBuilding.run(name, FLOORS_PER_BUILDING).lastInsertRowid;
      buildingIds.set(name, buildingId);
    });

    const remainingRoomTypes = Object.fromEntries(
      Object.values(ROOM_TYPES).map((type) => [type.capacity, type.total])
    );
    const patternState = { index: 0 };
    const rooms = [];
    const insertRoom = db.prepare(`
      INSERT INTO rooms (
        room_number, kind_of_room, capacity, current_occupancy, price, status,
        building_id, gender, toilet_count, has_aircon, has_water_heater
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    BUILDING_NAMES.forEach((buildingName) => {
      for (let floor = 1; floor <= FLOORS_PER_BUILDING; floor += 1) {
        for (let roomIndex = 1; roomIndex <= ROOMS_PER_FLOOR; roomIndex += 1) {
          const sequence = (floor - 1) * ROOMS_PER_FLOOR + roomIndex - 1;
          const roomType = getNextRoomType(remainingRoomTypes, patternState);
          const roomNumber = formatRoomNumber(floor, roomIndex);
          const gender = GENDER_PATTERN[sequence % GENDER_PATTERN.length];
          const roomId = insertRoom.run(
            roomNumber,
            `Phòng ${roomType.capacity} người`,
            roomType.capacity,
            0,
            roomType.price,
            'available',
            buildingIds.get(buildingName),
            gender,
            roomType.toilet_count,
            1,
            1
          ).lastInsertRowid;

          rooms.push({
            room_id: roomId,
            building_id: buildingIds.get(buildingName),
            building_name: buildingName,
            room_number: roomNumber,
            capacity: roomType.capacity,
            price: roomType.price,
            toilet_count: roomType.toilet_count,
            gender,
          });
        }
      }
    });

    const unallocatedRooms = Object.values(remainingRoomTypes).reduce((sum, value) => sum + value, 0);
    if (unallocatedRooms !== 0) {
      throw new Error(`Room type allocation mismatch: ${JSON.stringify(remainingRoomTypes)}`);
    }

    const roomBy = (buildingName, gender, index = 0) => {
      const matches = rooms.filter((room) => room.building_name === buildingName && room.gender === gender);
      const room = matches[index];
      if (!room) throw new Error(`Không tìm thấy phòng mẫu ${gender} tại ${buildingName}.`);
      return room;
    };

    const periodOldId = db.prepare(`
      INSERT INTO registration_periods (name, started_date, end_date, open_date, close_date, is_active)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      'Kỳ 1 năm học 2025-2026',
      '2025-09-01',
      '2026-02-28',
      '2025-07-01 08:00:00',
      '2025-08-20 17:00:00',
      0
    ).lastInsertRowid;
    const periodCurrentId = db.prepare(`
      INSERT INTO registration_periods (name, started_date, end_date, open_date, close_date, is_active)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      'Kỳ 2 năm học 2025-2026',
      '2026-03-01',
      '2026-08-31',
      '2026-01-01 08:00:00',
      '2026-02-20 17:00:00',
      0
    ).lastInsertRowid;
    const periodNextId = db.prepare(`
      INSERT INTO registration_periods (name, started_date, end_date, open_date, close_date, is_active)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      'Kỳ 1 năm học 2026-2027',
      '2026-09-01',
      '2027-02-28',
      '2026-06-01 08:00:00',
      '2026-08-31 17:00:00',
      1
    ).lastInsertRowid;

    const residentRooms = {
      sv001: roomBy('B1', 'Nam', 0),
      sv002: roomBy('B1', 'Nữ', 0),
      sv003: roomBy('B3', 'Nam', 0),
      sv004: roomBy('B3', 'Nữ', 1),
      sv005: roomBy('B5', 'Nam', 0),
      sv006: roomBy('B6', 'Nam', 0),
      sv007: roomBy('B1', 'Nữ', 0),
      sv008: roomBy('B7', 'Nam', 0),
      sv009: roomBy('B3', 'Nữ', 0),
      sv010: roomBy('B8', 'Nam', 0),
      sv011: roomBy('B5', 'Nữ', 0),
      sv012: roomBy('B9', 'Nam', 0),
      sv013: roomBy('B6', 'Nữ', 0),
      sv014: roomBy('B10', 'Nam', 0),
      sv015: roomBy('B7', 'Nữ', 0),
      sv016: roomBy('B13', 'Nam', 0),
      sv017: roomBy('B8', 'Nữ', 0),
      sv018: roomBy('B1', 'Nam', 1),
      sv019: roomBy('B9', 'Nữ', 0),
      sv020: roomBy('B3', 'Nam', 1),
      sv021: roomBy('B10', 'Nữ', 0),
      sv022: roomBy('B5', 'Nam', 1),
      sv023: roomBy('B13', 'Nữ', 0),
      sv024: roomBy('B6', 'Nam', 1),
    };

    const insertContract = db.prepare(`
      INSERT INTO contracts (student_id, room_id, created_date, status, deposit_amount, period_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const insertBill = db.prepare(`
      INSERT INTO bills (
        student_id, contract_id, title, type, total_amount, created_date,
        deadline_date, payment_status, payment_method, payment_date
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const contracts = new Map();

    const createContract = (username, room, status, periodId, createdDate = '2026-03-01') => {
      const student = students.get(username);
      const contractId = insertContract.run(
        student.studentId,
        room.room_id,
        createdDate,
        status,
        room.price,
        periodId
      ).lastInsertRowid;
      contracts.set(username, { contractId, room, status, periodId });
      return contractId;
    };
    const createBill = ({
      username,
      contractId,
      title,
      type,
      amount,
      createdDate,
      deadlineDate,
      status,
      method = null,
      paidAt = null,
    }) => insertBill.run(
      students.get(username).studentId,
      contractId || null,
      title,
      type,
      amount,
      createdDate,
      deadlineDate,
      status,
      method,
      paidAt
    ).lastInsertRowid;

    const activeUsernames = [
      'sv001', 'sv003', 'sv005', 'sv006', 'sv007', 'sv008', 'sv009', 'sv010',
      'sv011', 'sv012', 'sv013', 'sv014', 'sv015', 'sv016', 'sv017', 'sv018',
      'sv019', 'sv020', 'sv021', 'sv022', 'sv023', 'sv024',
    ];

    activeUsernames.forEach((username) => {
      const room = residentRooms[username];
      const contractId = createContract(username, room, 'active', periodCurrentId);
      createBill({
        username,
        contractId,
        title: 'Tiền phòng Kỳ 2 năm học 2025-2026',
        type: 'room',
        amount: room.price,
        createdDate: '2026-03-01',
        deadlineDate: '2026-03-15',
        status: 'paid',
        method: 'Chuyển khoản',
        paidAt: '2026-03-08 09:00:00',
      });
    });

    const sv002ContractId = createContract('sv002', residentRooms.sv002, 'pending_payment', periodNextId, '2026-06-20');
    createBill({
      username: 'sv002',
      contractId: sv002ContractId,
      title: 'Tiền phòng Kỳ 1 năm học 2026-2027',
      type: 'room',
      amount: residentRooms.sv002.price,
      createdDate: '2026-06-20',
      deadlineDate: '2026-07-20',
      status: 'unpaid',
    });

    const sv004ContractId = createContract('sv004', residentRooms.sv004, 'expired', periodOldId, '2025-09-01');
    createBill({
      username: 'sv004',
      contractId: sv004ContractId,
      title: 'Tiền phòng Kỳ 1 năm học 2025-2026',
      type: 'room',
      amount: residentRooms.sv004.price,
      createdDate: '2025-09-01',
      deadlineDate: '2025-09-15',
      status: 'paid',
      method: 'Chuyển khoản',
      paidAt: '2025-09-05 10:00:00',
    });

    const utilityPaidAmount = createUtilityAmount(120, 184, 40, 56);
    const utilityPaidBillId = createBill({
      username: 'sv001',
      contractId: contracts.get('sv001').contractId,
      title: `Điện nước tháng 5/2026 - P${residentRooms.sv001.room_number} ${residentRooms.sv001.building_name}`,
      type: 'utility',
      amount: utilityPaidAmount,
      createdDate: '2026-05-28',
      deadlineDate: '2026-06-15',
      status: 'paid',
      method: 'Chuyển khoản',
      paidAt: '2026-06-02 16:30:00',
    });
    const utilityUnpaidAmount = createUtilityAmount(210, 285, 70, 92);
    const utilityUnpaidBillId = createBill({
      username: 'sv003',
      contractId: contracts.get('sv003').contractId,
      title: `Điện nước tháng 6/2026 - P${residentRooms.sv003.room_number} ${residentRooms.sv003.building_name}`,
      type: 'utility',
      amount: utilityUnpaidAmount,
      createdDate: '2026-06-25',
      deadlineDate: '2026-07-15',
      status: 'unpaid',
    });

    const insertUtilityReading = db.prepare(`
      INSERT INTO utility_readings (
        room_id, bill_id, month, year, electric_unit_price, electric_old, electric_new,
        water_unit_price, water_old, water_new, confirmed_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertUtilityReading.run(
      residentRooms.sv001.room_id,
      utilityPaidBillId,
      5,
      2026,
      ELECTRIC_UNIT_PRICE,
      120,
      184,
      WATER_UNIT_PRICE,
      40,
      56,
      managerIds.get('admin01')
    );
    insertUtilityReading.run(
      residentRooms.sv003.room_id,
      utilityUnpaidBillId,
      6,
      2026,
      ELECTRIC_UNIT_PRICE,
      210,
      285,
      WATER_UNIT_PRICE,
      70,
      92,
      managerIds.get('admin01')
    );

    const insertWaitlist = db.prepare(`
      INSERT INTO waitlists (
        student_id, request_type, status, desired_room_id, reason,
        created_at, processed_at, note, period_id
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const createWaitlist = ({
      username,
      type,
      status,
      room = null,
      reason,
      createdAt,
      processedAt = null,
      note = null,
      periodId = null,
    }) => insertWaitlist.run(
      students.get(username).studentId,
      type,
      status,
      room?.room_id || null,
      reason,
      createdAt,
      processedAt,
      note,
      periodId
    ).lastInsertRowid;

    createWaitlist({
      username: 'sv002',
      type: 'register',
      status: 'approved',
      room: residentRooms.sv002,
      reason: 'Nhà xa trường, mong muốn được ở ký túc xá trong kỳ tới.',
      createdAt: '2026-06-10 09:00:00',
      processedAt: '2026-06-20 10:00:00',
      note: 'Đã duyệt, sinh viên cần thanh toán tiền phòng trước hạn.',
      periodId: periodNextId,
    });
    createWaitlist({
      username: 'sv005',
      type: 'extend',
      status: 'pending',
      reason: 'Em muốn tiếp tục ở ký túc xá trong kỳ 1 năm học 2026-2027.',
      createdAt: '2026-06-22 08:30:00',
      periodId: periodNextId,
    });
    createWaitlist({
      username: 'sv006',
      type: 'change',
      status: 'pending',
      room: roomBy('B8', 'Nam', 1),
      reason: 'Em muốn chuyển sang phòng yên tĩnh hơn để thuận tiện học tập.',
      createdAt: '2026-06-23 10:15:00',
      periodId: periodCurrentId,
    });
    createWaitlist({
      username: 'sv007',
      type: 'leave',
      status: 'pending',
      room: residentRooms.sv007,
      reason: 'Ngày dự kiến trả phòng: 2026-07-25\nGia đình chuyển nơi ở nên em xin trả phòng trước hạn.',
      createdAt: '2026-06-24 14:20:00',
      periodId: periodCurrentId,
    });
    createWaitlist({
      username: 'sv010',
      type: 'change',
      status: 'rejected',
      room: roomBy('B10', 'Nam', 1),
      reason: 'Em muốn chuyển sang phòng 6 người.',
      createdAt: '2026-05-18 11:00:00',
      processedAt: '2026-05-20 15:00:00',
      note: 'Phòng mong muốn chưa còn chỗ phù hợp.',
      periodId: periodCurrentId,
    });

    [
      ['sv025', roomBy('B9', 'Nam', 1), 'Em là sinh viên mới nhập học, cần chỗ ở gần trường.'],
      ['sv026', roomBy('B8', 'Nữ', 1), 'Gia đình ở xa, em mong được xét ở ký túc xá.'],
      ['sv027', roomBy('B13', 'Nam', 1), 'Em thuộc diện ưu tiên và muốn ổn định nơi ở đầu năm học.'],
      ['sv028', roomBy('B10', 'Nữ', 1), 'Em cần chỗ ở để thuận tiện tham gia học kỳ mới.'],
    ].forEach(([username, room, reason], index) => {
      createWaitlist({
        username,
        type: 'register',
        status: 'pending',
        room,
        reason,
        createdAt: `2026-06-${22 + index} 08:${String(10 + index).padStart(2, '0')}:00`,
        periodId: periodNextId,
      });
    });
    createWaitlist({
      username: 'sv029',
      type: 'register',
      status: 'rejected',
      room: roomBy('B6', 'Nam', 2),
      reason: 'Em muốn ở phòng ít người hơn.',
      createdAt: '2026-06-12 09:00:00',
      processedAt: '2026-06-14 16:00:00',
      note: 'Chưa đủ điều kiện ưu tiên trong đợt xét này.',
      periodId: periodNextId,
    });
    createWaitlist({
      username: 'sv030',
      type: 'register',
      status: 'cancelled',
      room: roomBy('B7', 'Nữ', 1),
      reason: 'Em đã tìm được chỗ ở cùng người thân nên xin hủy đơn.',
      createdAt: '2026-06-15 09:30:00',
      processedAt: '2026-06-18 09:00:00',
      periodId: periodNextId,
    });

    const insertIncident = db.prepare(`
      INSERT INTO incident_reports (
        room_id, reporter_id, title, description, status, created_at,
        resolved_at, cost, handle_id, manager_note
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertIncident.run(
      residentRooms.sv001.room_id,
      students.get('sv001').studentId,
      'Đèn phòng bị hỏng',
      `Bóng đèn phòng ${residentRooms.sv001.room_number} ${residentRooms.sv001.building_name} bị cháy.`,
      'resolved',
      '2026-05-05 08:30:00',
      '2026-05-06 10:00:00',
      80000,
      managerIds.get('admin01'),
      'Đã thay bóng đèn mới.'
    );
    insertIncident.run(
      residentRooms.sv003.room_id,
      students.get('sv003').studentId,
      'Quạt trần không hoạt động',
      `Quạt trần phòng ${residentRooms.sv003.room_number} quay rất yếu và phát tiếng kêu.`,
      'processing',
      '2026-06-16 14:00:00',
      null,
      0,
      managerIds.get('admin02'),
      'Đã liên hệ thợ sửa chữa.'
    );
    insertIncident.run(
      residentRooms.sv008.room_id,
      students.get('sv008').studentId,
      'Rò rỉ nước trong nhà tắm',
      `Ống nước tại nhà tắm phòng ${residentRooms.sv008.room_number} bị rò nhẹ.`,
      'new',
      '2026-06-26 09:00:00',
      null,
      0,
      null,
      null
    );

    const insertAssetType = db.prepare(`
      INSERT INTO asset_types (
        name, unit, price, total_quantity, stock_quantity,
        description, scope, per_resident_quantity
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const atDieuHoa = insertAssetType.run('Điều hòa', 'Cái', 9000000, 432, 20, 'Điều hòa 2 chiều 12000 BTU', 'room', 0).lastInsertRowid;
    const atNongLanh = insertAssetType.run('Bình nóng lạnh', 'Cái', 3500000, 432, 20, 'Bình nóng lạnh 20L', 'room', 0).lastInsertRowid;
    const atTuDung = insertAssetType.run('Tủ đựng đồ', 'Cái', 600000, 1200, 100, 'Tủ đựng đồ chung của phòng', 'room', 0).lastInsertRowid;
    const atDen = insertAssetType.run('Đèn', 'Bộ', 80000, 1500, 200, 'Đèn LED ốp trần 24W', 'room', 0).lastInsertRowid;
    const atODien = insertAssetType.run('Ổ điện', 'Cái', 50000, 1500, 300, 'Ổ điện 5 lỗ', 'room', 0).lastInsertRowid;
    const atVoiNuoc = insertAssetType.run('Vòi nước', 'Cái', 150000, 864, 50, 'Vòi nước inox', 'room', 0).lastInsertRowid;
    const atLavabo = insertAssetType.run('Lavabo', 'Cái', 800000, 432, 20, 'Lavabo sứ', 'room', 0).lastInsertRowid;
    const atGuong = insertAssetType.run('Gương', 'Cái', 200000, 432, 30, 'Gương soi toàn thân', 'room', 0).lastInsertRowid;
    const atBonCau = insertAssetType.run('Bồn cầu', 'Cái', 1500000, 432, 10, 'Bồn cầu 2 nút xả', 'room', 0).lastInsertRowid;
    const atSenTam = insertAssetType.run('Sen tắm', 'Cái', 350000, 432, 30, 'Bộ sen tắm inox', 'room', 0).lastInsertRowid;

    const totalCapacity = rooms.reduce((sum, room) => sum + room.capacity, 0);
    if (totalCapacity !== 4200) throw new Error(`Expected 4200 resident slots, received ${totalCapacity}.`);
    const atGiuong = insertAssetType.run(
      'Giường',
      'Cái',
      1500000,
      totalCapacity + 200,
      200,
      'Giường sắt đơn 1 tầng',
      'personal',
      1
    ).lastInsertRowid;
    const atTuCaNhan = insertAssetType.run(
      'Tủ cá nhân',
      'Cái',
      800000,
      totalCapacity + 300,
      300,
      'Tủ đầu giường cá nhân',
      'personal',
      1
    ).lastInsertRowid;

    const insertRoomAsset = db.prepare(`
      INSERT INTO room_assets (room_id, type_id, quantity, condition, assigned_date)
      VALUES (?, ?, ?, ?, ?)
    `);
    const assignRoomAssets = (room, condition = 'good') => {
      insertRoomAsset.run(room.room_id, atDieuHoa, 1, condition, '2026-03-01');
      insertRoomAsset.run(room.room_id, atNongLanh, 1, condition, '2026-03-01');
      insertRoomAsset.run(room.room_id, atTuDung, 1, condition, '2026-03-01');
      insertRoomAsset.run(room.room_id, atDen, 1, condition, '2026-03-01');
      insertRoomAsset.run(room.room_id, atODien, 2, condition, '2026-03-01');
      insertRoomAsset.run(room.room_id, atVoiNuoc, room.toilet_count, condition, '2026-03-01');
      insertRoomAsset.run(room.room_id, atLavabo, room.toilet_count, condition, '2026-03-01');
      insertRoomAsset.run(room.room_id, atGuong, room.toilet_count, condition, '2026-03-01');
      insertRoomAsset.run(room.room_id, atBonCau, room.toilet_count, condition, '2026-03-01');
      insertRoomAsset.run(room.room_id, atSenTam, room.toilet_count, condition, '2026-03-01');
    };
    rooms.forEach((room, index) => {
      const condition = index % 20 === 0 ? 'broken' : index % 10 === 0 ? 'minor_damage' : 'good';
      assignRoomAssets(room, condition);
    });

    const insertPersonalUnit = db.prepare(`
      INSERT INTO personal_asset_units (
        type_id, asset_code, home_room_id, status, condition, allocated_at, note
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    let bedSequence = 1;
    let lockerSequence = 1;
    rooms.forEach((room) => {
      for (let index = 0; index < room.capacity; index += 1) {
        insertPersonalUnit.run(
          atGiuong,
          `GIUONG-${String(bedSequence).padStart(6, '0')}`,
          room.room_id,
          'available',
          'good',
          '2026-03-01',
          null
        );
        bedSequence += 1;
        insertPersonalUnit.run(
          atTuCaNhan,
          `TU-${String(lockerSequence).padStart(6, '0')}`,
          room.room_id,
          'available',
          'good',
          '2026-03-01',
          null
        );
        lockerSequence += 1;
      }
    });
    for (let index = 0; index < 200; index += 1) {
      insertPersonalUnit.run(atGiuong, `GIUONG-${String(bedSequence).padStart(6, '0')}`, null, 'in_stock', 'good', '2026-03-01', 'Dự phòng trong kho');
      bedSequence += 1;
    }
    for (let index = 0; index < 300; index += 1) {
      insertPersonalUnit.run(atTuCaNhan, `TU-${String(lockerSequence).padStart(6, '0')}`, null, 'in_stock', 'good', '2026-03-01', 'Dự phòng trong kho');
      lockerSequence += 1;
    }

    const findAvailableUnit = db.prepare(`
      SELECT asset_unit_id
      FROM personal_asset_units
      WHERE home_room_id = ? AND type_id = ? AND status = 'available'
      ORDER BY asset_unit_id
      LIMIT 1
    `);
    const markUnitAssigned = db.prepare(`
      UPDATE personal_asset_units
      SET status = 'assigned', last_assigned_at = ?
      WHERE asset_unit_id = ?
    `);
    const insertPersonalAssignment = db.prepare(`
      INSERT INTO personal_assets (
        student_id, room_id, type_id, asset_unit_id, quantity, condition, assigned_date, returned_date, note
      )
      VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?)
    `);

    activeUsernames.forEach((username) => {
      const student = students.get(username);
      const contract = contracts.get(username);
      [atGiuong, atTuCaNhan].forEach((typeId) => {
        const unit = findAvailableUnit.get(contract.room.room_id, typeId);
        if (!unit) throw new Error(`Missing personal asset unit for room ${contract.room.room_id}.`);
        markUnitAssigned.run('2026-03-01', unit.asset_unit_id);
        insertPersonalAssignment.run(
          student.studentId,
          contract.room.room_id,
          typeId,
          unit.asset_unit_id,
          'good',
          '2026-03-01',
          null,
          null
        );
      });
    });

    const releasePersonalAssets = (username, returnedDate, note) => {
      const activeAssets = db.prepare(`
        SELECT personal_asset_id, asset_unit_id
        FROM personal_assets
        WHERE student_id = ? AND returned_date IS NULL
      `).all(students.get(username).studentId);
      activeAssets.forEach((asset) => {
        db.prepare(`
          UPDATE personal_assets
          SET returned_date = ?, note = ?
          WHERE personal_asset_id = ?
        `).run(returnedDate, note, asset.personal_asset_id);
        db.prepare(`
          UPDATE personal_asset_units
          SET status = 'available', note = ?
          WHERE asset_unit_id = ?
        `).run(note, asset.asset_unit_id);
      });
    };
    releasePersonalAssets('sv006', '2026-06-21', 'Đã kiểm kê và trả vật tư để chờ duyệt chuyển phòng.');
    releasePersonalAssets('sv007', '2026-06-21', 'Đã kiểm kê và trả vật tư để chờ duyệt trả phòng.');

    const insertCard = db.prepare(`
      INSERT INTO student_cards (student_id, card_number, issued_date, expiry_date, status, replaced_by, note)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    activeUsernames.forEach((username) => {
      const no = String(studentNumber(username)).padStart(3, '0');
      insertCard.run(
        students.get(username).studentId,
        `THE-20260301-${no}`,
        '2026-03-01',
        '2026-08-31',
        'active',
        null,
        'Cấp theo hợp đồng lưu trú đang hiệu lực.'
      );
    });
    insertCard.run(
      students.get('sv004').studentId,
      'THE-20250901-004',
      '2025-09-01',
      '2026-02-28',
      'expired',
      null,
      'Thẻ đã hết hạn theo hợp đồng cũ.'
    );

    db.prepare(`
      INSERT INTO card_requests (student_id, reason, status, fee_amount, bill_id, created_at, processed_at, processed_by, manager_note)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      students.get('sv001').studentId,
      'Em làm mất thẻ nội trú tại thư viện, xin được cấp lại.',
      'pending',
      0,
      null,
      '2026-06-25 09:20:00',
      null,
      null,
      null
    );
    db.prepare(`
      INSERT INTO card_requests (student_id, reason, status, fee_amount, bill_id, created_at, processed_at, processed_by, manager_note)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      students.get('sv010').studentId,
      'Thẻ bị xước nhẹ, em muốn đổi thẻ mới.',
      'rejected',
      0,
      null,
      '2026-05-20 13:00:00',
      '2026-05-21 08:30:00',
      managerIds.get('admin02'),
      'Thẻ vẫn sử dụng được, chưa cần cấp lại.'
    );

    const parkingPaidBillId = createBill({
      username: 'sv008',
      contractId: null,
      title: 'Phí gửi xe 1 tháng - 29A1-123.45',
      type: 'parking',
      amount: PARKING_MONTHLY_FEE,
      createdDate: '2026-06-01',
      deadlineDate: '2026-06-08',
      status: 'paid',
      method: 'Chuyển khoản',
      paidAt: '2026-06-03 12:00:00',
    });
    const parkingUnpaidBillId = createBill({
      username: 'sv010',
      contractId: null,
      title: 'Phí gửi xe 3 tháng - 30B2-999.99',
      type: 'parking',
      amount: PARKING_MONTHLY_FEE * 3,
      createdDate: '2026-06-26',
      deadlineDate: '2026-07-05',
      status: 'unpaid',
    });
    const activeParkingId = db.prepare(`
      INSERT INTO parking_registrations (
        student_id, license_plate, vehicle_type, color, brand, reason, status,
        valid_from, valid_until, monthly_fee, bill_id, created_at, processed_at, processed_by, note
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      students.get('sv008').studentId,
      '29A1-123.45',
      'Xe máy',
      'Đen',
      'Honda',
      'Đi học và đi làm thêm buổi tối.',
      'active',
      '2026-06-03',
      '2026-07-03',
      PARKING_MONTHLY_FEE,
      parkingPaidBillId,
      '2026-06-01 10:00:00',
      '2026-06-02 09:00:00',
      managerIds.get('admin01'),
      'Đã duyệt vé tháng.'
    ).lastInsertRowid;
    db.prepare(`
      INSERT INTO parking_registrations (
        student_id, license_plate, vehicle_type, color, brand, reason, status,
        valid_from, valid_until, monthly_fee, bill_id, created_at, processed_at, processed_by, note
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      students.get('sv009').studentId,
      '30B2-888.99',
      'Xe điện',
      'Trắng',
      'VinFast',
      'Em cần gửi xe điện để đi thực tập.',
      'pending',
      null,
      null,
      PARKING_MONTHLY_FEE,
      null,
      '2026-06-25 15:00:00',
      null,
      null,
      null
    );
    db.prepare(`
      INSERT INTO parking_registrations (
        student_id, license_plate, vehicle_type, color, brand, reason, status,
        valid_from, valid_until, monthly_fee, bill_id, created_at, processed_at, processed_by, note
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      students.get('sv010').studentId,
      '30B2-999.99',
      'Xe điện',
      'Xanh',
      'VinFast',
      'Đăng ký gửi xe dài hạn.',
      'pending_payment',
      null,
      null,
      PARKING_MONTHLY_FEE,
      parkingUnpaidBillId,
      '2026-06-24 11:00:00',
      '2026-06-26 09:00:00',
      managerIds.get('admin01'),
      'Đã duyệt, chờ sinh viên thanh toán.'
    );
    db.prepare("INSERT INTO parking_logs (parking_id, action, logged_at, note) VALUES (?, ?, ?, ?)")
      .run(activeParkingId, 'enter', '2026-06-27 07:35:00', 'Vào bãi cổng chính');
    db.prepare("INSERT INTO parking_logs (parking_id, action, logged_at, note) VALUES (?, ?, ?, ?)")
      .run(activeParkingId, 'exit', '2026-06-27 17:45:00', 'Ra bãi cổng chính');

    const insertMarketplaceItem = db.prepare(`
      INSERT INTO marketplace_items (
        seller_id, title, description, price, condition, category, images,
        status, buyer_id, created_at, approved_at, approved_by, sold_at, reject_reason
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const item1Id = insertMarketplaceItem.run(
      students.get('sv001').studentId,
      'Bán lại sách Giải tích 1',
      'Sách còn mới, có ghi chú một vài trang bằng bút chì.',
      25000,
      'good',
      'books',
      null,
      'approved',
      null,
      '2026-06-12 09:00:00',
      '2026-06-12 15:00:00',
      managerIds.get('admin01'),
      null,
      null
    ).lastInsertRowid;
    const item2Id = insertMarketplaceItem.run(
      students.get('sv009').studentId,
      'Cho tặng móc áo',
      'Còn dư khoảng 20 móc áo nhựa, bạn nào cần có thể qua nhận.',
      0,
      'used',
      'other',
      null,
      'approved',
      null,
      '2026-06-14 20:00:00',
      '2026-06-15 08:00:00',
      managerIds.get('admin02'),
      null,
      null
    ).lastInsertRowid;
    insertMarketplaceItem.run(
      students.get('sv003').studentId,
      'Bàn gấp sinh viên',
      'Bàn bị lỏng một chân nhưng vẫn dùng tạm được.',
      10000,
      'worn',
      'furniture',
      null,
      'pending',
      null,
      '2026-06-26 18:00:00',
      null,
      null,
      null,
      null
    );
    insertMarketplaceItem.run(
      students.get('sv012').studentId,
      'Máy sấy tóc mini',
      'Máy hoạt động bình thường, mình không còn nhu cầu dùng.',
      60000,
      'good',
      'electronics',
      null,
      'sold',
      students.get('sv017').studentId,
      '2026-05-20 12:00:00',
      '2026-05-20 15:00:00',
      managerIds.get('admin01'),
      '2026-05-25 19:00:00',
      null
    );
    db.prepare("INSERT INTO marketplace_interests (item_id, buyer_id, message, status, created_at) VALUES (?, ?, ?, ?, ?)")
      .run(item1Id, students.get('sv008').studentId, 'Bạn còn sách không, tối nay mình qua phòng lấy được không?', 'pending', '2026-06-13 10:00:00');
    db.prepare("INSERT INTO marketplace_interests (item_id, buyer_id, message, status, created_at) VALUES (?, ?, ?, ?, ?)")
      .run(item2Id, students.get('sv011').studentId, 'Mình xin một nửa số móc áo nhé.', 'accepted', '2026-06-16 09:00:00');

    const chGeneralId = db.prepare("INSERT INTO chat_channels (name, type) VALUES (?, ?)")
      .run('Kênh chung KTX', 'general').lastInsertRowid;
    const chB1Id = db.prepare("INSERT INTO chat_channels (name, type, related_id) VALUES (?, ?, ?)")
      .run('Tòa B1 - Thông báo', 'general', buildingIds.get('B1')).lastInsertRowid;
    const chB3Id = db.prepare("INSERT INTO chat_channels (name, type, related_id) VALUES (?, ?, ?)")
      .run('Tòa B3 - Thông báo', 'general', buildingIds.get('B3')).lastInsertRowid;

    const allUserIds = [...userIds.values()];
    const insertChannelMember = db.prepare("INSERT OR IGNORE INTO channel_members (channel_id, user_id) VALUES (?, ?)");
    allUserIds.forEach((userId) => insertChannelMember.run(chGeneralId, userId));
    ['admin01', 'admin02', 'yendung', 'sv001', 'sv002', 'sv007', 'sv018'].forEach((username) => {
      insertChannelMember.run(chB1Id, userIds.get(username));
    });
    ['admin01', 'admin02', 'yendung', 'sv003', 'sv009', 'sv020'].forEach((username) => {
      insertChannelMember.run(chB3Id, userIds.get(username));
    });

    const insertMessage = db.prepare("INSERT INTO messages (channel_id, sender_id, content, sent_at) VALUES (?, ?, ?, ?)");
    insertMessage.run(chGeneralId, userIds.get('admin01'), 'Xin chào tất cả sinh viên! Chào mừng các em đến với KTX.', '2026-06-01 08:00:00');
    insertMessage.run(chGeneralId, userIds.get('sv001'), 'Em chào ban quản lý, phòng em đã nhận đủ vật tư.', '2026-06-01 09:30:00');
    insertMessage.run(chGeneralId, userIds.get('yendung'), 'Thông báo: giờ đóng cửa KTX là 23:00 hằng ngày.', '2026-06-02 10:00:00');
    insertMessage.run(chB1Id, userIds.get('admin02'), 'Tòa B1 chú ý vệ sinh hành lang vào thứ 7 lúc 8:00 sáng.', '2026-06-03 08:00:00');
    insertMessage.run(chB1Id, userIds.get('sv007'), 'Dạ em đã nắm thông tin ạ.', '2026-06-03 08:30:00');
    insertMessage.run(chB3Id, userIds.get('sv003'), `Phòng ${residentRooms.sv003.room_number} ${residentRooms.sv003.building_name} có ai cần mua quạt không ạ?`, '2026-06-05 15:00:00');

    const insertNotification = db.prepare(`
      INSERT INTO notifications (user_id, title, content, type, link, read_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertNotification.run(
      students.get('sv001').userId,
      'Yêu cầu cấp lại thẻ đang chờ duyệt',
      'Yêu cầu cấp lại thẻ nội trú của bạn đã được gửi đến ban quản lý.',
      'card',
      '/student/residence',
      null,
      '2026-06-25 09:21:00'
    );
    insertNotification.run(
      students.get('sv002').userId,
      'Đơn đăng ký phòng đã được duyệt',
      'Vui lòng thanh toán tiền phòng trước ngày 20/07/2026 để kích hoạt lưu trú.',
      'waitlist',
      '/student/bill-room',
      null,
      '2026-06-20 10:01:00'
    );
    insertNotification.run(
      students.get('sv003').userId,
      'Có hóa đơn điện nước mới',
      'Hóa đơn điện nước tháng 6/2026 đã được tạo.',
      'bill',
      '/student/bill-service',
      null,
      '2026-06-25 11:00:00'
    );

    db.prepare(`
      UPDATE rooms
      SET current_occupancy = (
        SELECT COUNT(*)
        FROM contracts c
        WHERE c.room_id = rooms.room_id AND c.status IN ('active', 'pending_payment')
      )
    `).run();
    db.prepare(`
      UPDATE rooms
      SET status = CASE
        WHEN status = 'maintenance' THEN 'maintenance'
        WHEN current_occupancy >= capacity THEN 'full'
        ELSE 'available'
      END
    `).run();

    return {
      buildingCount: BUILDING_NAMES.length,
      roomCount: rooms.length,
      activeContractCount: activeUsernames.length,
    };
  })();

  validateSeed(db);
  saveDB();

  console.log(`Seed completed: ${summary.buildingCount} buildings, ${summary.roomCount} rooms.`);
  console.log(`Active residents: ${summary.activeContractCount}. Student accounts: sv001 - sv030 / ${DEFAULT_PASSWORD}`);
  console.log('Manager accounts: admin01 / admin02 use password123; yendung uses 123456.');
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
