const db = require('../config/database');

// Lấy danh sách phòng (có thể lọc theo tòa, trạng thái, giới tính)
const getAll = ({ building_id, status, gender, search = '' } = {}) => {
  let query = `
    SELECT r.*, b.name as building_name
    FROM rooms r JOIN buildings b ON r.building_id = b.building_id
    WHERE 1=1
  `;
  const params = [];

  if (building_id) { query += ' AND r.building_id = ?'; params.push(building_id); }
  if (status) { query += ' AND r.status = ?'; params.push(status); }
  if (gender) { query += ' AND r.gender = ?'; params.push(gender); }
  if (search) { query += ' AND r.room_number LIKE ?'; params.push(`%${search}%`); }

  query += ' ORDER BY b.name, r.room_number';

  return db.prepare(query).all(...params);
};

// Lấy danh sách phòng còn chỗ trống
const getAvailable = ({ gender } = {}) => {
  let query = `
    SELECT r.*, b.name as building_name,
           (r.capacity - r.current_occupancy) as available_slots
    FROM rooms r JOIN buildings b ON r.building_id = b.building_id
    WHERE r.status = 'available' AND r.current_occupancy < r.capacity
  `;
  const params = [];
  if (gender) { query += ' AND r.gender = ?'; params.push(gender); }
  query += ' ORDER BY b.name, r.room_number';

  return db.prepare(query).all(...params);
};

// Lấy chi tiết một phòng
const getById = (roomId) => {
  const room = db.prepare(`
    SELECT r.*, b.name as building_name, b.total_floors
    FROM rooms r JOIN buildings b ON r.building_id = b.building_id
    WHERE r.room_id = ?
  `).get(roomId);

  if (!room) throw { status: 404, message: 'Không tìm thấy phòng.' };

  // Tài sản trong phòng
  room.assets = db.prepare(`
    SELECT ra.*, at.name as asset_name, at.unit
    FROM room_assets ra JOIN asset_types at ON ra.type_id = at.type_id
    WHERE ra.room_id = ?
  `).all(roomId);

  // Sinh viên đang ở phòng
  room.residents = db.prepare(`
    SELECT s.student_id, s.student_code, u.full_name, u.phone, c.created_date
    FROM contracts c
    JOIN students s ON c.student_id = s.student_id
    JOIN users u ON s.user_id = u.user_id
    WHERE c.room_id = ? AND c.status = 'active'
  `).all(roomId);

  return room;
};

// Thêm phòng mới
const create = (data) => {
  const {
    room_number,
    kind_of_room,
    capacity,
    price,
    building_id,
    gender,
    toilet_count,
    has_aircon,
    has_water_heater,
  } = data;

  const exist = db.prepare('SELECT room_id FROM rooms WHERE room_number = ? AND building_id = ?').get(room_number, building_id);
  if (exist) throw { status: 409, message: 'Phòng này đã tồn tại trong tòa nhà.' };

  const result = db.prepare(`
    INSERT INTO rooms (
      room_number, kind_of_room, capacity, price, building_id, gender,
      toilet_count, has_aircon, has_water_heater
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    room_number,
    kind_of_room || 'Thường',
    capacity,
    price,
    building_id,
    gender || 'Nam',
    toilet_count ?? 1,
    has_aircon ?? 1,
    has_water_heater ?? 1
  );

  return getById(result.lastInsertRowid);
};

// Cập nhật thông tin phòng
const update = (roomId, data) => {
  const room = db.prepare('SELECT room_id FROM rooms WHERE room_id = ?').get(roomId);
  if (!room) throw { status: 404, message: 'Không tìm thấy phòng.' };

  const {
    room_number,
    kind_of_room,
    capacity,
    price,
    status,
    gender,
    toilet_count,
    has_aircon,
    has_water_heater,
  } = data;

  db.prepare(`
    UPDATE rooms SET room_number = COALESCE(?, room_number),
                     kind_of_room = COALESCE(?, kind_of_room),
                     capacity = COALESCE(?, capacity),
                     price = COALESCE(?, price),
                     status = COALESCE(?, status),
                     gender = COALESCE(?, gender),
                     toilet_count = COALESCE(?, toilet_count),
                     has_aircon = COALESCE(?, has_aircon),
                     has_water_heater = COALESCE(?, has_water_heater)
    WHERE room_id = ?
  `).run(
    room_number,
    kind_of_room,
    capacity,
    price,
    status,
    gender,
    toilet_count,
    has_aircon,
    has_water_heater,
    roomId
  );

  return getById(roomId);
};

module.exports = { getAll, getAvailable, getById, create, update };
