const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const { INITIAL_MENU } = require('./seedData');

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'menu.json');

let pool = null;

function ensureFileStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(INITIAL_MENU, null, 2));
  }
}

function readFileMenu() {
  ensureFileStore();
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return INITIAL_MENU;
  }
}

function writeFileMenu(items) {
  ensureFileStore();
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2));
}

async function initDb() {
  if (!process.env.DATABASE_URL) {
    ensureFileStore();
    console.log('[menu-service] Modo almacenamiento local JSON activado (sin DATABASE_URL)');
    return;
  }

  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
  });

  await pool.query(`
    CREATE TABLE IF NOT EXISTS menu_items (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      base_price NUMERIC(10,2) NOT NULL,
      image TEXT NOT NULL,
      sizes JSONB,
      crust_options JSONB,
      extras JSONB,
      available BOOLEAN NOT NULL DEFAULT true,
      popular BOOLEAN DEFAULT false,
      vegetarian BOOLEAN DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM menu_items');
  if (rows[0].count === 0) {
    for (const item of INITIAL_MENU) {
      await upsertMenuItem(item);
    }
    console.log(`[menu-service] Seed inicial de ${INITIAL_MENU.length} platos cargado en PostgreSQL`);
  }
}

function mapRow(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    basePrice: Number(row.base_price),
    image: row.image,
    ...(row.sizes ? { sizes: row.sizes } : {}),
    ...(row.crust_options ? { crustOptions: row.crust_options } : {}),
    ...(row.extras ? { extras: row.extras } : {}),
    available: Boolean(row.available),
    popular: Boolean(row.popular),
    vegetarian: Boolean(row.vegetarian)
  };
}

async function listMenuItems() {
  if (!pool) return readFileMenu();
  const { rows } = await pool.query('SELECT * FROM menu_items ORDER BY created_at ASC, name ASC');
  return rows.map(mapRow);
}

async function upsertMenuItem(item) {
  if (!pool) {
    const items = readFileMenu();
    const idx = items.findIndex((i) => i.id === item.id);
    if (idx >= 0) {
      items[idx] = item;
    } else {
      items.unshift(item);
    }
    writeFileMenu(items);
    return item;
  }

  const { rows } = await pool.query(
    `INSERT INTO menu_items (id, name, category, description, base_price, image, sizes, crust_options, extras, available, popular, vegetarian)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
     ON CONFLICT (id) DO UPDATE SET
       name = EXCLUDED.name,
       category = EXCLUDED.category,
       description = EXCLUDED.description,
       base_price = EXCLUDED.base_price,
       image = EXCLUDED.image,
       sizes = EXCLUDED.sizes,
       crust_options = EXCLUDED.crust_options,
       extras = EXCLUDED.extras,
       available = EXCLUDED.available,
       popular = EXCLUDED.popular,
       vegetarian = EXCLUDED.vegetarian
     RETURNING *`,
    [
      item.id,
      item.name,
      item.category,
      item.description || '',
      Number(item.basePrice),
      item.image || '',
      item.sizes ? JSON.stringify(item.sizes) : null,
      item.crustOptions ? JSON.stringify(item.crustOptions) : null,
      item.extras ? JSON.stringify(item.extras) : null,
      item.available !== false,
      Boolean(item.popular),
      Boolean(item.vegetarian)
    ]
  );
  return mapRow(rows[0]);
}

async function setAvailability(id, available) {
  if (!pool) {
    const items = readFileMenu();
    const idx = items.findIndex((i) => i.id === id);
    if (idx === -1) return null;
    items[idx] = { ...items[idx], available: Boolean(available) };
    writeFileMenu(items);
    return items[idx];
  }

  const { rows } = await pool.query(
    'UPDATE menu_items SET available = $2 WHERE id = $1 RETURNING *',
    [id, Boolean(available)]
  );
  return rows[0] ? mapRow(rows[0]) : null;
}

async function deleteMenuItem(id) {
  if (!pool) {
    const items = readFileMenu();
    const filtered = items.filter((i) => i.id !== id);
    writeFileMenu(filtered);
    return filtered.length !== items.length;
  }

  const result = await pool.query('DELETE FROM menu_items WHERE id = $1', [id]);
  return result.rowCount > 0;
}

async function replaceMenu(items) {
  if (!pool) {
    writeFileMenu(items);
    return items;
  }

  await pool.query('BEGIN');
  try {
    await pool.query('DELETE FROM menu_items');
    for (const item of items) {
      await upsertMenuItem(item);
    }
    await pool.query('COMMIT');
    return await listMenuItems();
  } catch (err) {
    await pool.query('ROLLBACK');
    throw err;
  }
}

module.exports = {
  initDb,
  listMenuItems,
  upsertMenuItem,
  setAvailability,
  deleteMenuItem,
  replaceMenu
};
