/**
 * config/database.js
 *
 * Wrapper đồng bộ cho sql.js với file persistence.
 * sql.js là SQLite chạy thuần JavaScript (WebAssembly),
 * không cần cài Visual Studio hay build tools.
 *
 * Cách dùng: giống better-sqlite3 (synchronous API)
 *   const db = require('./config/database');
 *   db.prepare('SELECT * FROM users').all();
 *   db.prepare('INSERT INTO users ...').run(params);
 */

const fs = require('fs');
const path = require('path');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../data/ktx.db');
const SCHEMA_PATH = path.join(__dirname, '../database/schema.sql');

// Đảm bảo thư mục data tồn tại
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// ──────────────────────────────────────────────
// Khởi tạo sql.js đồng bộ
// ──────────────────────────────────────────────
const initSqlJs = require('sql.js');

// Cache instance
let _db = null;
let transactionDepth = 0;

function getDB() {
  if (_db) return _db;
  throw new Error('Database chưa được khởi tạo. Gọi initDatabase() trước.');
}

/**
 * Khởi tạo database (gọi một lần khi server start)
 * Trả về Promise<db>
 */
async function initDatabase() {
  if (_db) return _db;

  const SQL = await initSqlJs();

  // Load từ file nếu tồn tại, ngược lại tạo mới
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    _db = new SQL.Database(fileBuffer);
  } else {
    _db = new SQL.Database();
  }

  // Chạy schema nếu có
  if (fs.existsSync(SCHEMA_PATH)) {
    const schema = fs.readFileSync(SCHEMA_PATH, 'utf-8');
    _db.run(schema);
  }

  runMigrations(_db);
  saveDB(); // Lưu ngay sau khi tạo schema/migration

  // Bật foreign keys sau migration vì SQLite cần rebuild bảng khi đổi CHECK.
  _db.run('PRAGMA foreign_keys = ON;');

  console.log('✅ Đã khởi tạo database SQLite (sql.js):', DB_PATH);
  return _db;
}

function runMigrations(database) {
  migrateContractsPendingPayment(database);
  migrateRoomFacilities(database);
  migrateNotifications(database);
  migrateBillsNewTypes(database);
  migrateNewFeatureTables(database);
  migrateStudentCardsHistory(database);
  backfillCardsForActiveResidents(database);
  migrateParkingPendingPayment(database);
  migrateAssetScope(database);
  migratePersonalAssets(database);
  migratePersonalAssetUnits(database);
}

function columnExists(database, tableName, columnName) {
  const result = database.exec(`PRAGMA table_info(${tableName})`)[0];
  const rows = result?.values || [];
  return rows.some((row) => row[1] === columnName);
}

function migrateRoomFacilities(database) {
  const columns = [
    ['toilet_count', 'INTEGER NOT NULL DEFAULT 1'],
    ['has_aircon', 'INTEGER NOT NULL DEFAULT 1'],
    ['has_water_heater', 'INTEGER NOT NULL DEFAULT 1'],
  ];

  columns.forEach(([name, definition]) => {
    if (!columnExists(database, 'rooms', name)) {
      database.run(`ALTER TABLE rooms ADD COLUMN ${name} ${definition};`);
    }
  });
}

function migrateContractsPendingPayment(database) {
  const table = database.exec("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'contracts'")[0];
  const createSql = table?.values?.[0]?.[0] || '';

  if (!createSql || createSql.includes("'pending_payment'")) return;

  database.run('PRAGMA foreign_keys = OFF;');
  database.run(`
    CREATE TABLE contracts_new (
      contract_id    INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id     INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
      room_id        INTEGER NOT NULL REFERENCES rooms(room_id),
      created_date   TEXT NOT NULL DEFAULT (date('now', 'localtime')),
      status         TEXT NOT NULL DEFAULT 'active'
                     CHECK(status IN ('pending_payment', 'active', 'expired', 'cancelled')),
      deposit_amount REAL DEFAULT 0,
      period_id      INTEGER REFERENCES registration_periods(period_id)
    );
  `);
  database.run(`
    INSERT INTO contracts_new (contract_id, student_id, room_id, created_date, status, deposit_amount, period_id)
    SELECT contract_id, student_id, room_id, created_date, status, deposit_amount, period_id
    FROM contracts;
  `);
  database.run('DROP TABLE contracts;');
  database.run('ALTER TABLE contracts_new RENAME TO contracts;');
}

function migrateNotifications(database) {
  database.run(`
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
  `);
  database.run('CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);');
}

function migrateBillsNewTypes(database) {
  // SQLite không hỗ trợ ALTER COLUMN, rebuild bảng nếu chưa có type mới
  const result = database.exec("SELECT sql FROM sqlite_master WHERE type='table' AND name='bills'");
  const billsSql = result[0]?.values?.[0]?.[0] || '';
  if (billsSql.includes("'card_fee'")) return; // Đã migrate rồi

  database.run('PRAGMA foreign_keys = OFF;');
  database.run(`
    CREATE TABLE bills_new (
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
  `);
  database.run(`INSERT INTO bills_new SELECT * FROM bills;`);
  database.run(`DROP TABLE bills;`);
  database.run(`ALTER TABLE bills_new RENAME TO bills;`);
  database.run('PRAGMA foreign_keys = ON;');
  console.log('✅ Migrated bills table: added card_fee, parking types');
}

function migrateNewFeatureTables(database) {
  // Thẻ nội trú
  database.run(`CREATE TABLE IF NOT EXISTS student_cards (
    card_id      INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id   INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    card_number  TEXT NOT NULL UNIQUE,
    issued_date  TEXT NOT NULL DEFAULT (date('now','localtime')),
    expiry_date  TEXT,
    status       TEXT NOT NULL DEFAULT 'active'
                 CHECK(status IN ('active', 'locked', 'expired', 'replaced')),
    replaced_by  INTEGER REFERENCES student_cards(card_id),
    note         TEXT
  );`);
  database.run(`CREATE TABLE IF NOT EXISTS card_requests (
    request_id   INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id   INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    reason       TEXT NOT NULL,
    status       TEXT NOT NULL DEFAULT 'pending'
                 CHECK(status IN ('pending', 'approved', 'rejected')),
    fee_amount   REAL DEFAULT 0,
    bill_id      INTEGER REFERENCES bills(bill_id),
    created_at   TEXT NOT NULL DEFAULT (datetime('now','localtime')),
    processed_at TEXT,
    processed_by INTEGER REFERENCES managers(manager_id),
    manager_note TEXT
  );`);
  // Gửi xe
  database.run(`CREATE TABLE IF NOT EXISTS parking_registrations (
    parking_id     INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id     INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    license_plate  TEXT NOT NULL,
    vehicle_type   TEXT NOT NULL CHECK(vehicle_type IN ('Xe máy', 'Xe đạp', 'Xe điện')),
    color          TEXT,
    brand          TEXT,
    reason         TEXT,
    status         TEXT NOT NULL DEFAULT 'pending'
                   CHECK(status IN ('pending', 'pending_payment', 'active', 'expired', 'rejected', 'cancelled')),
    valid_from     TEXT,
    valid_until    TEXT,
    monthly_fee    REAL NOT NULL DEFAULT 50000,
    bill_id        INTEGER REFERENCES bills(bill_id),
    created_at     TEXT NOT NULL DEFAULT (datetime('now','localtime')),
    processed_at   TEXT,
    processed_by   INTEGER REFERENCES managers(manager_id),
    note           TEXT
  );`);
  database.run(`CREATE TABLE IF NOT EXISTS parking_logs (
    log_id     INTEGER PRIMARY KEY AUTOINCREMENT,
    parking_id INTEGER NOT NULL REFERENCES parking_registrations(parking_id) ON DELETE CASCADE,
    action     TEXT NOT NULL CHECK(action IN ('enter', 'exit')),
    logged_at  TEXT NOT NULL DEFAULT (datetime('now','localtime')),
    note       TEXT
  );`);
  // Siêu thị KTX
  database.run(`CREATE TABLE IF NOT EXISTS marketplace_items (
    item_id       INTEGER PRIMARY KEY AUTOINCREMENT,
    seller_id     INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    title         TEXT NOT NULL,
    description   TEXT,
    price         REAL NOT NULL DEFAULT 0,
    condition     TEXT NOT NULL DEFAULT 'good'
                  CHECK(condition IN ('new', 'good', 'used', 'worn')),
    category      TEXT NOT NULL DEFAULT 'other'
                  CHECK(category IN ('electronics', 'furniture', 'books', 'clothing', 'other')),
    images        TEXT,
    status        TEXT NOT NULL DEFAULT 'pending'
                  CHECK(status IN ('pending', 'approved', 'rejected', 'sold', 'hidden')),
    buyer_id      INTEGER REFERENCES students(student_id),
    created_at    TEXT NOT NULL DEFAULT (datetime('now','localtime')),
    approved_at   TEXT,
    approved_by   INTEGER REFERENCES managers(manager_id),
    sold_at       TEXT,
    reject_reason TEXT
  );`);
  database.run(`CREATE TABLE IF NOT EXISTS marketplace_interests (
    interest_id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id     INTEGER NOT NULL REFERENCES marketplace_items(item_id) ON DELETE CASCADE,
    buyer_id    INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    message     TEXT,
    status      TEXT NOT NULL DEFAULT 'pending'
                CHECK(status IN ('pending', 'accepted', 'rejected')),
    created_at  TEXT NOT NULL DEFAULT (datetime('now','localtime')),
    UNIQUE(item_id, buyer_id)
  );`);
  // Indexes
  database.run('CREATE INDEX IF NOT EXISTS idx_student_cards_student ON student_cards(student_id);');
  database.run("CREATE UNIQUE INDEX IF NOT EXISTS idx_student_cards_one_active ON student_cards(student_id) WHERE status = 'active';");
  database.run('CREATE INDEX IF NOT EXISTS idx_card_requests_student ON card_requests(student_id);');
  database.run('CREATE INDEX IF NOT EXISTS idx_parking_student ON parking_registrations(student_id);');
  database.run('CREATE INDEX IF NOT EXISTS idx_marketplace_seller ON marketplace_items(seller_id);');
  database.run('CREATE INDEX IF NOT EXISTS idx_marketplace_status ON marketplace_items(status);');
  console.log('✅ Migrated: student_cards, card_requests, parking_registrations, parking_logs, marketplace_items, marketplace_interests');
}

function migrateStudentCardsHistory(database) {
  const result = database.exec("SELECT sql FROM sqlite_master WHERE type='table' AND name='student_cards'");
  const createSql = result[0]?.values?.[0]?.[0] || '';
  if (!createSql) return;

  if (/\bstudent_id\s+INTEGER\s+NOT\s+NULL\s+UNIQUE\b/i.test(createSql)) {
    database.run('PRAGMA foreign_keys = OFF;');
    database.run(`
      CREATE TABLE student_cards_new (
        card_id      INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id   INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
        card_number  TEXT NOT NULL UNIQUE,
        issued_date  TEXT NOT NULL DEFAULT (date('now','localtime')),
        expiry_date  TEXT,
        status       TEXT NOT NULL DEFAULT 'active'
                     CHECK(status IN ('active', 'locked', 'expired', 'replaced')),
        replaced_by  INTEGER REFERENCES student_cards(card_id),
        note         TEXT
      );
    `);
    database.run(`
      INSERT INTO student_cards_new (card_id, student_id, card_number, issued_date, expiry_date, status, replaced_by, note)
      SELECT card_id, student_id, card_number, issued_date, expiry_date, status, replaced_by, note
      FROM student_cards;
    `);
    database.run('DROP TABLE student_cards;');
    database.run('ALTER TABLE student_cards_new RENAME TO student_cards;');
    database.run('PRAGMA foreign_keys = ON;');
    console.log('✅ Migrated student_cards: removed UNIQUE(student_id)');
  }

  database.run(`
    UPDATE student_cards
    SET status = 'replaced'
    WHERE status = 'active'
      AND card_id NOT IN (
        SELECT MAX(card_id)
        FROM student_cards
        WHERE status = 'active'
        GROUP BY student_id
      );
  `);
  database.run('CREATE INDEX IF NOT EXISTS idx_student_cards_student ON student_cards(student_id);');
  database.run("CREATE UNIQUE INDEX IF NOT EXISTS idx_student_cards_one_active ON student_cards(student_id) WHERE status = 'active';");
}

function backfillCardsForActiveResidents(database) {
  database.run(`
    INSERT INTO student_cards (student_id, card_number, expiry_date, status, note)
    SELECT active_residents.student_id,
           'THE-AUTO-' || strftime('%Y%m%d', 'now', 'localtime') || '-' || printf('%06d', active_residents.student_id),
           active_residents.end_date,
           'active',
           'Tự động cấp cho sinh viên đang có hợp đồng hiệu lực.'
    FROM (
      SELECT c.student_id, MAX(rp.end_date) AS end_date
      FROM contracts c
      LEFT JOIN registration_periods rp ON c.period_id = rp.period_id
      WHERE c.status = 'active'
      GROUP BY c.student_id
    ) active_residents
    WHERE NOT EXISTS (
      SELECT 1
      FROM student_cards sc
      WHERE sc.student_id = active_residents.student_id
    );
  `);
}

function migrateParkingPendingPayment(database) {
  const result = database.exec("SELECT sql FROM sqlite_master WHERE type='table' AND name='parking_registrations'");
  const createSql = result[0]?.values?.[0]?.[0] || '';
  if (!createSql || createSql.includes("'pending_payment'")) return;

  database.run('PRAGMA foreign_keys = OFF;');
  database.run(`
    CREATE TABLE parking_registrations_new (
      parking_id     INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id     INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
      license_plate  TEXT NOT NULL,
      vehicle_type   TEXT NOT NULL CHECK(vehicle_type IN ('Xe máy', 'Xe đạp', 'Xe điện')),
      color          TEXT,
      brand          TEXT,
      reason         TEXT,
      status         TEXT NOT NULL DEFAULT 'pending'
                     CHECK(status IN ('pending', 'pending_payment', 'active', 'expired', 'rejected', 'cancelled')),
      valid_from     TEXT,
      valid_until    TEXT,
      monthly_fee    REAL NOT NULL DEFAULT 50000,
      bill_id        INTEGER REFERENCES bills(bill_id),
      created_at     TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      processed_at   TEXT,
      processed_by   INTEGER REFERENCES managers(manager_id),
      note           TEXT
    );
  `);
  database.run(`
    INSERT INTO parking_registrations_new (
      parking_id, student_id, license_plate, vehicle_type, color, brand, reason, status,
      valid_from, valid_until, monthly_fee, bill_id, created_at, processed_at, processed_by, note
    )
    SELECT parking_id, student_id, license_plate, vehicle_type, color, brand, reason, status,
           valid_from, valid_until, monthly_fee, bill_id, created_at, processed_at, processed_by, note
    FROM parking_registrations;
  `);
  database.run('DROP TABLE parking_registrations;');
  database.run('ALTER TABLE parking_registrations_new RENAME TO parking_registrations;');
  database.run('PRAGMA foreign_keys = ON;');
  database.run(`
    UPDATE parking_registrations
    SET status = 'pending_payment', valid_from = NULL, valid_until = NULL
    WHERE status = 'active'
      AND bill_id IN (
        SELECT bill_id FROM bills
        WHERE type = 'parking' AND payment_status = 'unpaid'
      );
  `);
  database.run('CREATE INDEX IF NOT EXISTS idx_parking_student ON parking_registrations(student_id);');
  console.log('✅ Migrated parking_registrations: added pending_payment status');
}

function migrateAssetScope(database) {
  // Thêm cột scope vào asset_types nếu chưa có
  if (!columnExists(database, 'asset_types', 'scope')) {
    database.run(`ALTER TABLE asset_types ADD COLUMN scope TEXT NOT NULL DEFAULT 'room'
                  CHECK(scope IN ('room', 'personal'));`);
    // Đặt scope = 'personal' cho đồ cá nhân đã có (Giường, Tủ cá nhân) nếu tồn tại
    database.run(`UPDATE asset_types SET scope = 'personal'
                  WHERE name IN ('Giường', 'Tủ cá nhân', 'Giường tầng');`);
    console.log('✅ Migrated asset_types: added scope column');
  }

  if (!columnExists(database, 'asset_types', 'per_resident_quantity')) {
    database.run(`ALTER TABLE asset_types ADD COLUMN per_resident_quantity INTEGER NOT NULL DEFAULT 0;`);
    database.run(`
      UPDATE asset_types
      SET per_resident_quantity = 1
      WHERE scope = 'personal' AND name IN ('Giường', 'Tủ cá nhân');
    `);
    console.log('✅ Migrated asset_types: added per_resident_quantity');
  }
}

function migratePersonalAssets(database) {
  database.run(`CREATE TABLE IF NOT EXISTS personal_assets (
    personal_asset_id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id        INTEGER NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    room_id           INTEGER NOT NULL REFERENCES rooms(room_id),
    type_id           INTEGER NOT NULL REFERENCES asset_types(type_id) ON DELETE CASCADE,
    quantity          INTEGER NOT NULL DEFAULT 1,
    condition         TEXT DEFAULT 'good'
                      CHECK(condition IN ('good', 'minor_damage', 'broken')),
    assigned_date     TEXT NOT NULL DEFAULT (date('now', 'localtime')),
    returned_date     TEXT,
    note              TEXT
  );`);
  database.run('CREATE INDEX IF NOT EXISTS idx_personal_assets_student ON personal_assets(student_id);');
  database.run('CREATE INDEX IF NOT EXISTS idx_personal_assets_room ON personal_assets(room_id);');
  database.run('CREATE INDEX IF NOT EXISTS idx_room_assets_room ON room_assets(room_id);');
  console.log('✅ Migrated: personal_assets table ready');
}

function queryRows(database, sql, params = []) {
  const result = database.exec(sql, params);
  if (!result[0]) return [];
  const { columns, values } = result[0];
  return values.map((row) => Object.fromEntries(columns.map((column, index) => [column, row[index]])));
}

function migratePersonalAssetUnits(database) {
  database.run(`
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
  `);

  if (!columnExists(database, 'personal_assets', 'asset_unit_id')) {
    database.run('ALTER TABLE personal_assets ADD COLUMN asset_unit_id INTEGER REFERENCES personal_asset_units(asset_unit_id);');
  }

  database.run('CREATE INDEX IF NOT EXISTS idx_personal_asset_units_room ON personal_asset_units(home_room_id);');
  database.run('CREATE INDEX IF NOT EXISTS idx_personal_asset_units_type_status ON personal_asset_units(type_id, status);');
  database.run(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_personal_assets_active_unit
    ON personal_assets(asset_unit_id) WHERE returned_date IS NULL;
  `);

  const legacyAssets = queryRows(database, `
    SELECT pa.*
    FROM personal_assets pa
    JOIN asset_types at ON pa.type_id = at.type_id
    WHERE pa.asset_unit_id IS NULL AND at.scope = 'personal'
    ORDER BY pa.personal_asset_id
  `);

  legacyAssets.forEach((asset) => {
    const quantity = Math.max(1, Number(asset.quantity || 1));
    for (let index = 0; index < quantity; index += 1) {
      const status = asset.returned_date ? 'in_stock' : 'assigned';
      const homeRoomId = asset.returned_date ? null : asset.room_id;
      database.run(`
        INSERT INTO personal_asset_units (
          type_id, asset_code, home_room_id, status, condition, allocated_at, last_assigned_at, note
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        asset.type_id,
        `LEGACY-${asset.type_id}-${asset.personal_asset_id}-${index + 1}`,
        homeRoomId,
        status,
        asset.condition || 'good',
        asset.assigned_date,
        asset.returned_date ? null : asset.assigned_date,
        asset.note || 'Imported from legacy personal asset record.',
      ]);
      const unitId = database.exec('SELECT last_insert_rowid() AS id')[0].values[0][0];

      if (index === 0) {
        database.run('UPDATE personal_assets SET asset_unit_id = ?, quantity = 1 WHERE personal_asset_id = ?', [unitId, asset.personal_asset_id]);
      } else {
        database.run(`
          INSERT INTO personal_assets (
            student_id, room_id, type_id, asset_unit_id, quantity, condition, assigned_date, returned_date, note
          ) VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?)
        `, [
          asset.student_id,
          asset.room_id,
          asset.type_id,
          unitId,
          asset.condition || 'good',
          asset.assigned_date,
          asset.returned_date,
          asset.note,
        ]);
      }
    }
  });

  if (legacyAssets.length) {
    console.log(`✅ Migrated ${legacyAssets.length} legacy personal asset records to physical units`);
  }
}

/**
 * Lưu database ra file
 */
function saveDB() {
  if (!_db) return;
  const data = _db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

// ──────────────────────────────────────────────
// Wrapper API giống better-sqlite3 (synchronous)
// ──────────────────────────────────────────────

/**
 * db.prepare(sql).all(...params)   → trả mảng rows
 * db.prepare(sql).get(...params)   → trả 1 row hoặc undefined
 * db.prepare(sql).run(...params)   → trả { lastInsertRowid, changes }
 */
const db = {
  prepare(sql) {
    return {
      all(...params) {
        const database = getDB();
        const stmt = database.prepare(sql);
        const rows = [];
        stmt.bind(flattenParams(params));
        while (stmt.step()) {
          rows.push(stmt.getAsObject());
        }
        stmt.free();
        return rows;
      },

      get(...params) {
        const database = getDB();
        const stmt = database.prepare(sql);
        stmt.bind(flattenParams(params));
        let row = undefined;
        if (stmt.step()) {
          row = stmt.getAsObject();
        }
        stmt.free();
        return row;
      },

      run(...params) {
        const database = getDB();
        database.run(sql, flattenParams(params));
        const lastInsertRowid = database.exec('SELECT last_insert_rowid()')[0]?.values[0][0] ?? 0;
        const changes = database.exec('SELECT changes()')[0]?.values[0][0] ?? 0;
        if (transactionDepth === 0) {
          saveDB(); // Auto-save sau mỗi write ngoài transaction
        }
        return { lastInsertRowid, changes };
      },
    };
  },

  exec(sql) {
    const database = getDB();
    database.run(sql);
    saveDB();
  },

  /**
   * Transaction wrapper
   * Nhận một function, trả về function đã được bọc trong transaction
   */
  transaction(fn) {
    return function(...args) {
      const database = getDB();
      const isOuterTransaction = transactionDepth === 0;

      if (isOuterTransaction) {
        database.run('BEGIN TRANSACTION');
      }
      transactionDepth += 1;

      try {
        const result = fn(...args);

        transactionDepth -= 1;
        if (isOuterTransaction) {
          database.run('COMMIT');
          saveDB();
        }

        return result;
      } catch (err) {
        transactionDepth = Math.max(0, transactionDepth - 1);

        if (isOuterTransaction) {
          try {
            database.run('ROLLBACK');
          } catch (rollbackErr) {
            err.rollbackError = rollbackErr.message;
          }
        }

        throw err;
      }
    };
  },

  pragma(pragmaStr) {
    const database = getDB();
    database.run(`PRAGMA ${pragmaStr};`);
  },
};

// Helper: sql.js nhận mảng flat, không phải spread
function flattenParams(params) {
  if (params.length === 0) return [];
  if (params.length === 1 && Array.isArray(params[0])) return params[0];
  return params;
}

module.exports = db;
module.exports.initDatabase = initDatabase;
module.exports.saveDB = saveDB;
