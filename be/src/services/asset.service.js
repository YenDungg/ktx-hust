const db = require('../config/database');

const PERSONAL_UNIT_STATUSES = ['in_stock', 'available', 'assigned', 'maintenance', 'retired'];
const CONDITIONS = ['good', 'minor_damage', 'broken'];

const asNonNegativeInteger = (value, fieldName) => {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0) {
    throw { status: 400, message: `${fieldName} phai la so nguyen khong am.` };
  }
  return number;
};

const asPositiveInteger = (value, fieldName) => {
  const number = asNonNegativeInteger(value, fieldName);
  if (number === 0) throw { status: 400, message: `${fieldName} phai lon hon 0.` };
  return number;
};

const getAssetType = (typeId) => {
  const assetType = db.prepare('SELECT * FROM asset_types WHERE type_id = ?').get(typeId);
  if (!assetType) throw { status: 404, message: 'Khong tim thay loai tai san.' };
  return assetType;
};

const getPersonalAssetType = (typeId) => {
  const assetType = getAssetType(typeId);
  if (assetType.scope !== 'personal') {
    throw { status: 400, message: 'Loai tai san nay khong phai do ca nhan.' };
  }
  return assetType;
};

const getRoom = (roomId) => {
  const room = db.prepare(`
    SELECT r.*, b.name AS building_name
    FROM rooms r JOIN buildings b ON r.building_id = b.building_id
    WHERE r.room_id = ?
  `).get(roomId);
  if (!room) throw { status: 404, message: 'Khong tim thay phong.' };
  return room;
};

const assetCodePrefix = (name) => {
  const normalized = String(name || 'asset')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toUpperCase();
  return normalized || 'ASSET';
};

const createWarehouseUnits = (assetType, quantity) => {
  if (!quantity) return;
  const existing = db.prepare('SELECT COUNT(*) AS count FROM personal_asset_units WHERE type_id = ?')
    .get(assetType.type_id).count;
  const insert = db.prepare(`
    INSERT INTO personal_asset_units (type_id, asset_code, status, condition)
    VALUES (?, ?, 'in_stock', 'good')
  `);
  const prefix = assetCodePrefix(assetType.name);

  for (let index = 1; index <= quantity; index += 1) {
    insert.run(assetType.type_id, `${prefix}-${String(existing + index).padStart(6, '0')}`);
  }
};

const syncPersonalTypeInventory = (typeId) => {
  const counts = db.prepare(`
    SELECT
      SUM(CASE WHEN status = 'in_stock' THEN 1 ELSE 0 END) AS stock_quantity,
      SUM(CASE WHEN status <> 'retired' THEN 1 ELSE 0 END) AS total_quantity
    FROM personal_asset_units
    WHERE type_id = ?
  `).get(typeId);

  db.prepare(`
    UPDATE asset_types
    SET stock_quantity = ?, total_quantity = ?
    WHERE type_id = ?
  `).run(Number(counts.stock_quantity || 0), Number(counts.total_quantity || 0), typeId);
};

const getAllTypes = (search = '', scope = '') => {
  let query = `SELECT * FROM asset_types WHERE name LIKE ?`;
  const params = [`%${search}%`];
  if (scope) { query += ' AND scope = ?'; params.push(scope); }
  query += ' ORDER BY scope, name';
  return db.prepare(query).all(...params);
};

const createType = (data) => {
  const { name, unit, price, total_quantity, stock_quantity, description, scope, per_resident_quantity } = data;
  const normalizedScope = scope || 'room';
  const initialTotal = normalizedScope === 'personal'
    ? asNonNegativeInteger(total_quantity ?? stock_quantity ?? 0, 'Tong so luong')
    : Number(total_quantity || 0);
  const perResident = asNonNegativeInteger(per_resident_quantity || 0, 'So luong moi cho o');

  let typeId;
  db.transaction(() => {
    const result = db.prepare(`
      INSERT INTO asset_types (
        name, unit, price, total_quantity, stock_quantity, description, scope, per_resident_quantity
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      name,
      unit || 'Cai',
      price || 0,
      normalizedScope === 'personal' ? 0 : initialTotal,
      normalizedScope === 'personal' ? 0 : Number(stock_quantity || 0),
      description || null,
      normalizedScope,
      normalizedScope === 'personal' ? perResident : 0
    );
    typeId = result.lastInsertRowid;

    if (normalizedScope === 'personal') {
      const assetType = getAssetType(typeId);
      createWarehouseUnits(assetType, initialTotal);
      syncPersonalTypeInventory(typeId);
    }
  })();

  return getAssetType(typeId);
};

const updateType = (typeId, data) => {
  const type = getAssetType(typeId);
  const requestedScope = data.scope || type.scope;
  const scopeChanged = requestedScope !== type.scope;

  if (scopeChanged) {
    const inRoomUse = db.prepare('SELECT asset_id FROM room_assets WHERE type_id = ? LIMIT 1').get(typeId);
    const inPersonalUse = db.prepare('SELECT asset_unit_id FROM personal_asset_units WHERE type_id = ? LIMIT 1').get(typeId);
    if (inRoomUse || inPersonalUse) {
      throw { status: 400, message: 'Khong the doi loai vat tu dang duoc su dung.' };
    }
  }

  if (requestedScope !== 'personal') {
    const { name, unit, price, total_quantity, stock_quantity, description, per_resident_quantity } = data;
    db.prepare(`
      UPDATE asset_types SET name = COALESCE(?, name), unit = COALESCE(?, unit), price = COALESCE(?, price),
             total_quantity = COALESCE(?, total_quantity), stock_quantity = COALESCE(?, stock_quantity),
             description = COALESCE(?, description), scope = ?, per_resident_quantity = COALESCE(?, 0)
      WHERE type_id = ?
    `).run(name, unit, price, total_quantity, stock_quantity, description, requestedScope, per_resident_quantity, typeId);
    return getAssetType(typeId);
  }

  const targetTotal = data.total_quantity === undefined || data.total_quantity === null
    ? Number(type.total_quantity || 0)
    : asNonNegativeInteger(data.total_quantity, 'Tong so luong');
  const perResident = data.per_resident_quantity === undefined || data.per_resident_quantity === null
    ? Number(type.per_resident_quantity || 0)
    : asNonNegativeInteger(data.per_resident_quantity, 'So luong moi cho o');

  db.transaction(() => {
    const actualTotal = db.prepare(`
      SELECT COUNT(*) AS count FROM personal_asset_units
      WHERE type_id = ? AND status <> 'retired'
    `).get(typeId).count;
    const delta = targetTotal - actualTotal;

    if (delta < 0) {
      const removable = db.prepare(`
        SELECT asset_unit_id FROM personal_asset_units
        WHERE type_id = ? AND status = 'in_stock'
        ORDER BY asset_unit_id DESC LIMIT ?
      `).all(typeId, Math.abs(delta));
      if (removable.length !== Math.abs(delta)) {
        throw { status: 400, message: 'Chi co the giam tong so luong bang vat tu con trong kho.' };
      }
      removable.forEach((unit) => {
        db.prepare('DELETE FROM personal_asset_units WHERE asset_unit_id = ?').run(unit.asset_unit_id);
      });
    } else if (delta > 0) {
      createWarehouseUnits(getAssetType(typeId), delta);
    }

    db.prepare(`
      UPDATE asset_types
      SET name = COALESCE(?, name), unit = COALESCE(?, unit), price = COALESCE(?, price),
          description = COALESCE(?, description), scope = 'personal', per_resident_quantity = ?
      WHERE type_id = ?
    `).run(data.name, data.unit, data.price, data.description, perResident, typeId);
    syncPersonalTypeInventory(typeId);
  })();

  return getAssetType(typeId);
};

const deleteType = (typeId) => {
  const inRoomUse = db.prepare('SELECT asset_id FROM room_assets WHERE type_id = ? LIMIT 1').get(typeId);
  const inPersonalUse = db.prepare('SELECT personal_asset_id FROM personal_assets WHERE type_id = ? LIMIT 1').get(typeId);
  const hasUnits = db.prepare('SELECT asset_unit_id FROM personal_asset_units WHERE type_id = ? LIMIT 1').get(typeId);
  if (inRoomUse || inPersonalUse || hasUnits) {
    throw { status: 400, message: 'Loai tai san dang duoc su dung, khong the xoa.' };
  }
  db.prepare('DELETE FROM asset_types WHERE type_id = ?').run(typeId);
  return { message: 'Da xoa loai tai san.' };
};

// Shared room assets remain quantity-based.
const getRoomAssets = (roomId) => db.prepare(`
  SELECT ra.*, at.name AS asset_name, at.unit, at.price, at.scope
  FROM room_assets ra
  JOIN asset_types at ON ra.type_id = at.type_id
  WHERE ra.room_id = ?
  ORDER BY at.name
`).all(roomId);

const assignAsset = (roomId, { type_id, quantity, condition }) => {
  const assetType = getAssetType(type_id);
  const normalizedQuantity = asPositiveInteger(quantity, 'So luong');
  if (assetType.scope !== 'room') {
    throw { status: 400, message: 'Loai tai san nay la do ca nhan.' };
  }
  if (assetType.stock_quantity < normalizedQuantity) {
    throw { status: 400, message: `So luong ton kho khong du (con ${assetType.stock_quantity}).` };
  }
  let assetId;
  db.transaction(() => {
    assetId = db.prepare(`
      INSERT INTO room_assets (room_id, type_id, quantity, condition) VALUES (?, ?, ?, ?)
    `).run(roomId, type_id, normalizedQuantity, condition || 'good').lastInsertRowid;
    db.prepare('UPDATE asset_types SET stock_quantity = stock_quantity - ? WHERE type_id = ?')
      .run(normalizedQuantity, type_id);
  })();
  return db.prepare(`
    SELECT ra.*, at.name AS asset_name FROM room_assets ra
    JOIN asset_types at ON ra.type_id = at.type_id
    WHERE ra.asset_id = ?
  `).get(assetId);
};

const updateRoomAsset = (assetId, { quantity, condition }) => {
  const asset = db.prepare('SELECT * FROM room_assets WHERE asset_id = ?').get(assetId);
  if (!asset) throw { status: 404, message: 'Khong tim thay tai san trong phong.' };
  db.prepare(`
    UPDATE room_assets
    SET quantity = COALESCE(?, quantity), condition = COALESCE(?, condition)
    WHERE asset_id = ?
  `).run(quantity, condition, assetId);
  return db.prepare(`
    SELECT ra.*, at.name AS asset_name, at.unit, at.price
    FROM room_assets ra JOIN asset_types at ON ra.type_id = at.type_id
    WHERE ra.asset_id = ?
  `).get(assetId);
};

const deleteRoomAsset = (assetId) => {
  const asset = db.prepare('SELECT * FROM room_assets WHERE asset_id = ?').get(assetId);
  if (!asset) throw { status: 404, message: 'Khong tim thay tai san trong phong.' };
  db.transaction(() => {
    db.prepare('DELETE FROM room_assets WHERE asset_id = ?').run(assetId);
    db.prepare('UPDATE asset_types SET stock_quantity = stock_quantity + ? WHERE type_id = ?')
      .run(asset.quantity, asset.type_id);
  })();
  return { message: 'Da xoa tai san khoi phong.' };
};

const getRoomPersonalInventory = (roomId) => {
  const room = getRoom(roomId);
  const summary = db.prepare(`
    SELECT
      at.type_id, at.name AS asset_name, at.unit, at.per_resident_quantity,
      ? * at.per_resident_quantity AS expected_quantity,
      COUNT(pau.asset_unit_id) AS allocated_quantity,
      SUM(CASE WHEN pau.status = 'available' THEN 1 ELSE 0 END) AS available_quantity,
      SUM(CASE WHEN pau.status = 'assigned' THEN 1 ELSE 0 END) AS assigned_quantity,
      SUM(CASE WHEN pau.status = 'maintenance' THEN 1 ELSE 0 END) AS maintenance_quantity
    FROM asset_types at
    LEFT JOIN personal_asset_units pau
      ON pau.type_id = at.type_id AND pau.home_room_id = ? AND pau.status <> 'retired'
    WHERE at.scope = 'personal'
    GROUP BY at.type_id
    ORDER BY at.name
  `).all(room.capacity, roomId).map((item) => ({
    ...item,
    expected_quantity: Number(item.expected_quantity || 0),
    allocated_quantity: Number(item.allocated_quantity || 0),
    available_quantity: Number(item.available_quantity || 0),
    assigned_quantity: Number(item.assigned_quantity || 0),
    maintenance_quantity: Number(item.maintenance_quantity || 0),
  }));

  const units = db.prepare(`
    SELECT
      pau.*, at.name AS asset_name, at.unit, at.per_resident_quantity,
      pa.personal_asset_id, pa.assigned_date AS handover_date, pa.note AS assignment_note,
      s.student_id, s.student_code, u.full_name AS student_name,
      (SELECT COUNT(*) FROM personal_assets history WHERE history.asset_unit_id = pau.asset_unit_id) AS history_count
    FROM personal_asset_units pau
    JOIN asset_types at ON pau.type_id = at.type_id
    LEFT JOIN personal_assets pa ON pa.asset_unit_id = pau.asset_unit_id AND pa.returned_date IS NULL
    LEFT JOIN students s ON pa.student_id = s.student_id
    LEFT JOIN users u ON s.user_id = u.user_id
    WHERE pau.home_room_id = ?
    ORDER BY at.name, pau.asset_code
  `).all(roomId);

  const residents = db.prepare(`
    SELECT s.student_id, s.student_code, u.full_name
    FROM contracts c
    JOIN students s ON c.student_id = s.student_id
    JOIN users u ON s.user_id = u.user_id
    WHERE c.room_id = ? AND c.status = 'active'
    ORDER BY u.full_name
  `).all(roomId);

  return { room, summary, units, residents };
};

const getPersonalUnitHistory = (assetUnitId) => {
  const unit = db.prepare(`
    SELECT pau.*, at.name AS asset_name, at.unit, r.room_number, b.name AS building_name
    FROM personal_asset_units pau
    JOIN asset_types at ON pau.type_id = at.type_id
    LEFT JOIN rooms r ON pau.home_room_id = r.room_id
    LEFT JOIN buildings b ON r.building_id = b.building_id
    WHERE pau.asset_unit_id = ?
  `).get(assetUnitId);
  if (!unit) throw { status: 404, message: 'Khong tim thay don vi vat tu.' };

  const assignments = db.prepare(`
    SELECT pa.*, s.student_code, u.full_name AS student_name,
           r.room_number, b.name AS building_name
    FROM personal_assets pa
    JOIN students s ON pa.student_id = s.student_id
    JOIN users u ON s.user_id = u.user_id
    JOIN rooms r ON pa.room_id = r.room_id
    JOIN buildings b ON r.building_id = b.building_id
    WHERE pa.asset_unit_id = ?
    ORDER BY pa.assigned_date DESC, pa.personal_asset_id DESC
  `).all(assetUnitId);

  return { unit, assignments };
};

const allocatePersonalUnits = (roomId, { type_id, quantity, condition = 'good', note }) => {
  const room = getRoom(roomId);
  const assetType = getPersonalAssetType(type_id);
  const normalizedQuantity = asPositiveInteger(quantity, 'So luong');
  if (!CONDITIONS.includes(condition)) throw { status: 400, message: 'Tinh trang khong hop le.' };

  const currentAllocation = db.prepare(`
    SELECT COUNT(*) AS count
    FROM personal_asset_units
    WHERE home_room_id = ? AND type_id = ? AND status <> 'retired'
  `).get(roomId, type_id).count;
  const expected = Number(room.capacity) * Number(assetType.per_resident_quantity || 0);
  if (expected > 0 && currentAllocation + normalizedQuantity > expected) {
    throw {
      status: 400,
      message: `Phong nay chi duoc cap toi da ${expected} ${assetType.unit || 'don vi'} ${assetType.name}.`,
    };
  }

  const stockUnits = db.prepare(`
    SELECT asset_unit_id FROM personal_asset_units
    WHERE type_id = ? AND status = 'in_stock'
    ORDER BY asset_unit_id
    LIMIT ?
  `).all(type_id, normalizedQuantity);
  if (stockUnits.length !== normalizedQuantity) {
    throw { status: 400, message: `So luong ton kho khong du (con ${stockUnits.length}).` };
  }

  db.transaction(() => {
    stockUnits.forEach((unit) => {
      db.prepare(`
        UPDATE personal_asset_units
        SET home_room_id = ?, status = 'available', condition = ?, allocated_at = date('now','localtime'), note = ?
        WHERE asset_unit_id = ?
      `).run(roomId, condition, note || null, unit.asset_unit_id);
    });
    syncPersonalTypeInventory(type_id);
  })();

  return getRoomPersonalInventory(roomId);
};

const assignPersonalUnit = (assetUnitId, { student_id, note }) => {
  const unit = db.prepare(`
    SELECT pau.*, at.name AS asset_name
    FROM personal_asset_units pau JOIN asset_types at ON pau.type_id = at.type_id
    WHERE pau.asset_unit_id = ?
  `).get(assetUnitId);
  if (!unit) throw { status: 404, message: 'Khong tim thay don vi vat tu.' };
  if (unit.status !== 'available' || !unit.home_room_id) {
    throw { status: 400, message: 'Vat tu nay khong san sang de ban giao.' };
  }

  const resident = db.prepare(`
    SELECT c.contract_id
    FROM contracts c
    WHERE c.student_id = ? AND c.room_id = ? AND c.status = 'active'
    LIMIT 1
  `).get(student_id, unit.home_room_id);
  if (!resident) {
    throw { status: 400, message: 'Sinh vien khong co hop dong dang hieu luc tai phong nay.' };
  }

  let personalAssetId;
  db.transaction(() => {
    const assigned = db.prepare(`
      SELECT personal_asset_id FROM personal_assets
      WHERE asset_unit_id = ? AND returned_date IS NULL
    `).get(assetUnitId);
    if (assigned) throw { status: 409, message: 'Vat tu da duoc ban giao cho sinh vien khac.' };

    personalAssetId = db.prepare(`
      INSERT INTO personal_assets (
        student_id, room_id, type_id, asset_unit_id, quantity, condition, note
      ) VALUES (?, ?, ?, ?, 1, ?, ?)
    `).run(student_id, unit.home_room_id, unit.type_id, assetUnitId, unit.condition, note || null).lastInsertRowid;
    db.prepare(`
      UPDATE personal_asset_units
      SET status = 'assigned', last_assigned_at = datetime('now','localtime')
      WHERE asset_unit_id = ?
    `).run(assetUnitId);
  })();

  return db.prepare(`
    SELECT pa.*, pau.asset_code, at.name AS asset_name
    FROM personal_assets pa
    JOIN personal_asset_units pau ON pa.asset_unit_id = pau.asset_unit_id
    JOIN asset_types at ON pa.type_id = at.type_id
    WHERE pa.personal_asset_id = ?
  `).get(personalAssetId);
};

const getStudentPersonalAssets = (studentId) => db.prepare(`
  SELECT pa.*, pau.asset_code, pau.status AS unit_status, at.name AS asset_name, at.unit, at.price,
         r.room_number, b.name AS building_name
  FROM personal_assets pa
  JOIN personal_asset_units pau ON pa.asset_unit_id = pau.asset_unit_id
  JOIN asset_types at ON pau.type_id = at.type_id
  JOIN rooms r ON pa.room_id = r.room_id
  JOIN buildings b ON r.building_id = b.building_id
  WHERE pa.student_id = ? AND pa.returned_date IS NULL
  ORDER BY at.name, pau.asset_code
`).all(studentId);

const getRoomPersonalAssets = (roomId) => db.prepare(`
  SELECT pa.*, pau.asset_code, at.name AS asset_name, at.unit, at.price,
         u.full_name AS student_name, s.student_code
  FROM personal_assets pa
  JOIN personal_asset_units pau ON pa.asset_unit_id = pau.asset_unit_id
  JOIN asset_types at ON pau.type_id = at.type_id
  JOIN students s ON pa.student_id = s.student_id
  JOIN users u ON s.user_id = u.user_id
  WHERE pa.room_id = ? AND pa.returned_date IS NULL
  ORDER BY u.full_name, at.name
`).all(roomId);

const updatePersonalAsset = (personalAssetId, { condition, note }) => {
  const asset = db.prepare(`
    SELECT pa.*, pau.asset_unit_id
    FROM personal_assets pa JOIN personal_asset_units pau ON pa.asset_unit_id = pau.asset_unit_id
    WHERE pa.personal_asset_id = ?
  `).get(personalAssetId);
  if (!asset) throw { status: 404, message: 'Khong tim thay vat tu ca nhan.' };
  if (condition && !CONDITIONS.includes(condition)) throw { status: 400, message: 'Tinh trang khong hop le.' };

  db.transaction(() => {
    db.prepare(`
      UPDATE personal_assets SET condition = COALESCE(?, condition), note = COALESCE(?, note)
      WHERE personal_asset_id = ?
    `).run(condition || null, note ?? null, personalAssetId);
    if (!asset.returned_date && condition) {
      db.prepare('UPDATE personal_asset_units SET condition = ? WHERE asset_unit_id = ?')
        .run(condition, asset.asset_unit_id);
    }
  })();
  return db.prepare('SELECT * FROM personal_assets WHERE personal_asset_id = ?').get(personalAssetId);
};

const returnPersonalAsset = (personalAssetId, { condition, note } = {}) => {
  const asset = db.prepare(`
    SELECT pa.*, pau.asset_unit_id, pau.home_room_id, pau.condition AS unit_condition
    FROM personal_assets pa
    JOIN personal_asset_units pau ON pa.asset_unit_id = pau.asset_unit_id
    WHERE pa.personal_asset_id = ?
  `).get(personalAssetId);
  if (!asset) throw { status: 404, message: 'Khong tim thay vat tu ca nhan.' };
  if (asset.returned_date) throw { status: 400, message: 'Vat tu nay da duoc tra.' };
  if (!asset.home_room_id) throw { status: 400, message: 'Vat tu khong co phong chu quan.' };
  const finalCondition = condition || asset.unit_condition || asset.condition;
  if (!CONDITIONS.includes(finalCondition)) throw { status: 400, message: 'Tinh trang khong hop le.' };
  const nextStatus = finalCondition === 'broken' ? 'maintenance' : 'available';

  db.transaction(() => {
    db.prepare(`
      UPDATE personal_assets
      SET returned_date = date('now','localtime'), condition = ?, note = COALESCE(?, note)
      WHERE personal_asset_id = ?
    `).run(finalCondition, note ?? null, personalAssetId);
    db.prepare(`
      UPDATE personal_asset_units
      SET status = ?, condition = ?
      WHERE asset_unit_id = ?
    `).run(nextStatus, finalCondition, asset.asset_unit_id);
  })();
  return { message: 'Da ghi nhan tra vat tu.', status: nextStatus };
};

const repairPersonalUnit = (assetUnitId, { condition = 'good', note } = {}) => {
  if (!CONDITIONS.includes(condition) || condition === 'broken') {
    throw { status: 400, message: 'Tinh trang sau sua phai la tot hoac hong nhe.' };
  }
  const unit = db.prepare('SELECT * FROM personal_asset_units WHERE asset_unit_id = ?').get(assetUnitId);
  if (!unit) throw { status: 404, message: 'Khong tim thay don vi vat tu.' };
  if (unit.status !== 'maintenance' || !unit.home_room_id) {
    throw { status: 400, message: 'Chi vat tu dang bao tri tai phong moi co the sua.' };
  }
  db.prepare(`
    UPDATE personal_asset_units
    SET status = 'available', condition = ?, note = COALESCE(?, note)
    WHERE asset_unit_id = ?
  `).run(condition, note ?? null, assetUnitId);
  return db.prepare('SELECT * FROM personal_asset_units WHERE asset_unit_id = ?').get(assetUnitId);
};

const retirePersonalUnit = (assetUnitId, { note } = {}) => {
  const unit = db.prepare('SELECT * FROM personal_asset_units WHERE asset_unit_id = ?').get(assetUnitId);
  if (!unit) throw { status: 404, message: 'Khong tim thay don vi vat tu.' };
  if (unit.status === 'assigned') throw { status: 400, message: 'Can thu hoi vat tu truoc khi thanh ly.' };
  if (unit.status === 'retired') throw { status: 400, message: 'Vat tu da duoc thanh ly.' };

  db.transaction(() => {
    db.prepare(`
      UPDATE personal_asset_units
      SET status = 'retired', note = COALESCE(?, note)
      WHERE asset_unit_id = ?
    `).run(note ?? null, assetUnitId);
    syncPersonalTypeInventory(unit.type_id);
  })();
  return db.prepare('SELECT * FROM personal_asset_units WHERE asset_unit_id = ?').get(assetUnitId);
};

module.exports = {
  getAllTypes,
  createType,
  updateType,
  deleteType,
  getRoomAssets,
  assignAsset,
  updateRoomAsset,
  deleteRoomAsset,
  getRoomPersonalInventory,
  getPersonalUnitHistory,
  allocatePersonalUnits,
  assignPersonalUnit,
  getStudentPersonalAssets,
  getRoomPersonalAssets,
  updatePersonalAsset,
  returnPersonalAsset,
  repairPersonalUnit,
  retirePersonalUnit,
};
