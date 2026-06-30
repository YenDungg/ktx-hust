const buildingService = require('../services/building.service');
const roomService = require('../services/room.service');
const db = require('../config/database');


// ====== Building Controllers ======

// GET /api/buildings
const getAllBuildings = (req, res, next) => {
  try {
    const data = buildingService.getAll();
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

// POST /api/buildings
const createBuilding = (req, res, next) => {
  try {
    const data = buildingService.create(req.body);
    res.status(201).json({ success: true, message: 'Thêm tòa nhà thành công.', data });
  } catch (err) { next(err); }
};

// ====== Room Controllers ======

// GET /api/rooms
const getAllRooms = (req, res, next) => {
  try {
    const { building_id, status, gender, search } = req.query;
    const data = roomService.getAll({ building_id, status, gender, search });
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

// GET /api/rooms/available
const getAvailableRooms = (req, res, next) => {
  try {
    const { gender } = req.query;
    const data = roomService.getAvailable({ gender });
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

// GET /api/rooms/:id
const getRoomById = (req, res, next) => {
  try {
    const data = roomService.getById(Number(req.params.id));
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

// POST /api/rooms
const createRoom = (req, res, next) => {
  try {
    const data = roomService.create(req.body);
    res.status(201).json({ success: true, message: 'Thêm phòng thành công.', data });
  } catch (err) { next(err); }
};

// PUT /api/rooms/:id
const updateRoom = (req, res, next) => {
  try {
    const data = roomService.update(Number(req.params.id), req.body);
    res.json({ success: true, message: 'Cập nhật phòng thành công.', data });
  } catch (err) { next(err); }
};

// ====== PUBLIC Controllers (không cần auth) – dùng cho Chatbot ======

// GET /api/rooms/public/buildings
// Trả về danh sách tòa nhà kèm thống kê số phòng, phòng trống
const getPublicBuildings = (req, res, next) => {
  try {
    const rows = db.prepare(`
      SELECT
        b.building_id,
        b.name,
        b.total_floors,
        COUNT(r.room_id)                                          AS total_rooms,
        SUM(CASE WHEN r.status = 'available'
                  AND r.current_occupancy < r.capacity THEN 1 ELSE 0 END) AS available_rooms,
        SUM(CASE WHEN r.status = 'full' THEN 1 ELSE 0 END)       AS full_rooms,
        SUM(r.capacity)                                           AS total_capacity,
        SUM(r.current_occupancy)                                  AS total_occupancy,
        MIN(r.price)                                              AS min_price,
        MAX(r.price)                                              AS max_price
      FROM buildings b
      LEFT JOIN rooms r ON b.building_id = r.building_id
      GROUP BY b.building_id
      ORDER BY b.name
    `).all();
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
};

// GET /api/rooms/public?building=B10&status=available&room_number=101&gender=Nam
// Trả về danh sách phòng (lọc theo tên tòa, trạng thái, số phòng, giới tính)
const getPublicRooms = (req, res, next) => {
  try {
    const { building, status, room_number, gender } = req.query;
    let query = `
      SELECT r.room_id, r.room_number, r.kind_of_room, r.capacity,
             r.current_occupancy, r.price, r.status, r.gender,
             r.toilet_count, r.has_aircon, r.has_water_heater,
             b.name AS building_name,
             (r.capacity - r.current_occupancy) AS available_slots
      FROM rooms r
      JOIN buildings b ON r.building_id = b.building_id
      WHERE 1=1
    `;
    const params = [];
    if (building) {
      query += ' AND UPPER(b.name) = UPPER(?)';
      params.push(building);
    }
    if (status) {
      query += ' AND r.status = ?';
      params.push(status);
    }
    if (room_number) {
      query += ' AND r.room_number = ?';
      params.push(room_number);
    }
    if (gender) {
      query += ' AND r.gender = ?';
      params.push(gender);
    }
    query += ' ORDER BY b.name, r.room_number';
    const rows = db.prepare(query).all(...params);
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
};


module.exports = {
  getAllBuildings, createBuilding,
  getAllRooms, getAvailableRooms, getRoomById, createRoom, updateRoom,
  getPublicBuildings, getPublicRooms,
};
