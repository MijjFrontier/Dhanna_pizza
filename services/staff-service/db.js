const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const { INITIAL_STAFF } = require('./seedData');

const DATA_DIR = path.join(__dirname, 'data');
const STAFF_FILE = path.join(DATA_DIR, 'staff.json');
const CUSTOMERS_FILE = path.join(DATA_DIR, 'customers.json');

let pool = null;

function ensureFileStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STAFF_FILE)) {
    fs.writeFileSync(STAFF_FILE, JSON.stringify(INITIAL_STAFF, null, 2));
  }
  if (!fs.existsSync(CUSTOMERS_FILE)) {
    fs.writeFileSync(CUSTOMERS_FILE, JSON.stringify([], null, 2));
  }
}

function readFileStaff() {
  ensureFileStore();
  try {
    return JSON.parse(fs.readFileSync(STAFF_FILE, 'utf8'));
  } catch {
    return INITIAL_STAFF;
  }
}

function writeFileStaff(list) {
  ensureFileStore();
  fs.writeFileSync(STAFF_FILE, JSON.stringify(list, null, 2));
}

function readFileCustomers() {
  ensureFileStore();
  try {
    return JSON.parse(fs.readFileSync(CUSTOMERS_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function writeFileCustomers(list) {
  ensureFileStore();
  fs.writeFileSync(CUSTOMERS_FILE, JSON.stringify(list, null, 2));
}

async function initDb() {
  if (!process.env.DATABASE_URL) {
    ensureFileStore();
    console.log('[staff-service] Modo almacenamiento local JSON activado (sin DATABASE_URL)');
    return;
  }

  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
  });

  await pool.query(`
    CREATE TABLE IF NOT EXISTS staff_users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      pin TEXT UNIQUE NOT NULL,
      email TEXT,
      phone TEXT,
      active BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS customers (
      uid TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      display_name TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM staff_users');
  if (rows[0].count === 0) {
    for (const staff of INITIAL_STAFF) {
      await pool.query(
        `INSERT INTO staff_users (id, name, role, pin, email, phone, active)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (id) DO NOTHING`,
        [staff.id, staff.name, staff.role, staff.pin, staff.email || null, staff.phone || null, staff.active !== false]
      );
    }
    console.log(`[staff-service] Seed inicial de ${INITIAL_STAFF.length} empleados cargado en PostgreSQL`);
  }
}

function mapStaffRow(row) {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    pin: row.pin,
    ...(row.email ? { email: row.email } : {}),
    ...(row.phone ? { phone: row.phone } : {}),
    active: Boolean(row.active)
  };
}

async function listStaff() {
  if (!pool) return readFileStaff();
  const { rows } = await pool.query('SELECT * FROM staff_users ORDER BY created_at ASC, name ASC');
  return rows.map(mapStaffRow);
}

async function findStaffByPin(pin) {
  if (!pool) {
    return readFileStaff().find((u) => u.pin === pin && u.active) || null;
  }
  const { rows } = await pool.query(
    'SELECT * FROM staff_users WHERE pin = $1 AND active = true LIMIT 1',
    [pin]
  );
  return rows[0] ? mapStaffRow(rows[0]) : null;
}

async function createStaff(data) {
  const cleanPin = String(data.pin || '').trim();
  if (!/^\d{4,6}$/.test(cleanPin)) {
    return { error: 'El PIN debe tener entre 4 y 6 dígitos numéricos.' };
  }

  const all = await listStaff();
  if (all.some((s) => s.pin === cleanPin)) {
    return { error: 'Ese PIN ya está asignado a otro empleado. Elige uno diferente.' };
  }

  const newStaff = {
    id: `usr-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
    name: String(data.name || '').trim(),
    role: data.role,
    pin: cleanPin,
    email: data.email || undefined,
    phone: data.phone || undefined,
    active: data.active !== false
  };

  if (!pool) {
    writeFileStaff([...all, newStaff]);
    return { user: newStaff };
  }

  const { rows } = await pool.query(
    `INSERT INTO staff_users (id, name, role, pin, email, phone, active)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [newStaff.id, newStaff.name, newStaff.role, newStaff.pin, newStaff.email || null, newStaff.phone || null, newStaff.active]
  );
  return { user: mapStaffRow(rows[0]) };
}

async function updateStaff(id, updates) {
  const all = await listStaff();
  const existing = all.find((s) => s.id === id);
  if (!existing) {
    return { error: 'Empleado no encontrado.', status: 404 };
  }

  const next = { ...existing, ...updates };
  if (updates.pin !== undefined) {
    const cleanPin = String(updates.pin).trim();
    if (!/^\d{4,6}$/.test(cleanPin)) {
      return { error: 'El PIN debe tener entre 4 y 6 dígitos numéricos.' };
    }
    if (all.some((s) => s.id !== id && s.pin === cleanPin)) {
      return { error: 'Ese PIN ya está en uso por otro empleado.' };
    }
    next.pin = cleanPin;
  }

  if (!pool) {
    writeFileStaff(all.map((s) => (s.id === id ? next : s)));
    return { user: next };
  }

  const { rows } = await pool.query(
    `UPDATE staff_users
     SET name = $2, role = $3, pin = $4, email = $5, phone = $6, active = $7
     WHERE id = $1
     RETURNING *`,
    [id, next.name, next.role, next.pin, next.email || null, next.phone || null, Boolean(next.active)]
  );
  return { user: mapStaffRow(rows[0]) };
}

async function deleteStaff(id) {
  const all = await listStaff();
  const target = all.find((s) => s.id === id);
  if (!target) {
    return { error: 'Empleado no encontrado.', status: 404 };
  }
  if (target.role === 'admin') {
    const activeAdmins = all.filter((s) => s.role === 'admin' && s.active);
    if (activeAdmins.length <= 1) {
      return { error: 'No puedes eliminar al único Administrador del sistema.' };
    }
  }

  if (!pool) {
    writeFileStaff(all.filter((s) => s.id !== id));
    return { deleted: true };
  }

  await pool.query('DELETE FROM staff_users WHERE id = $1', [id]);
  return { deleted: true };
}

async function upsertCustomerSession(email, displayName) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(displayName || '').trim() || cleanEmail.split('@')[0];
  const uid = 'cust-' + Buffer.from(cleanEmail).toString('base64url').slice(0, 16);

  if (!pool) {
    const customers = readFileCustomers();
    let existing = customers.find((c) => c.email === cleanEmail);
    if (existing) {
      existing = { ...existing, displayName: cleanName };
      writeFileCustomers(customers.map((c) => (c.email === cleanEmail ? existing : c)));
      return existing;
    }
    const created = { uid, email: cleanEmail, displayName: cleanName };
    writeFileCustomers([created, ...customers]);
    return created;
  }

  const { rows } = await pool.query(
    `INSERT INTO customers (uid, email, display_name)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE SET display_name = EXCLUDED.display_name
     RETURNING uid, email, display_name`,
    [uid, cleanEmail, cleanName]
  );

  return {
    uid: rows[0].uid,
    email: rows[0].email,
    displayName: rows[0].display_name
  };
}

module.exports = {
  initDb,
  listStaff,
  findStaffByPin,
  createStaff,
  updateStaff,
  deleteStaff,
  upsertCustomerSession
};
