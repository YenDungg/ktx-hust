const db = require('../config/database');

// Lấy tất cả tòa nhà
const getAll = () => {
  const buildings = db.prepare(`
    SELECT b.*, COUNT(r.room_id) as total_rooms
    FROM buildings b
    LEFT JOIN rooms r ON b.building_id = r.building_id
    GROUP BY b.building_id
    ORDER BY b.name
  `).all();
  return buildings;
};

// Thêm tòa nhà
const create = (data) => {
  const { name, total_floors } = data;
  const exist = db.prepare('SELECT building_id FROM buildings WHERE name = ?').get(name);
  if (exist) throw { status: 409, message: 'Tên tòa nhà đã tồn tại.' };

  const result = db.prepare('INSERT INTO buildings (name, total_floors) VALUES (?, ?)').run(name, total_floors || 0);
  return { building_id: result.lastInsertRowid, name, total_floors };
};

module.exports = { getAll, create };
