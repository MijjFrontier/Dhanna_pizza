const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'orders.json');

let pool = null;

function ensureFileStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
  }
}

function readFileOrders() {
  ensureFileStore();
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function writeFileOrders(orders) {
  ensureFileStore();
  fs.writeFileSync(DATA_FILE, JSON.stringify(orders, null, 2));
}

async function initDb() {
  if (!process.env.DATABASE_URL) {
    ensureFileStore();
    console.log('[orders-service] Modo almacenamiento local JSON activado (sin DATABASE_URL)');
    return;
  }

  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
  });

  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number INTEGER NOT NULL,
      type TEXT NOT NULL,
      table_number TEXT,
      customer JSONB NOT NULL,
      items JSONB NOT NULL,
      subtotal NUMERIC(10,2) NOT NULL,
      delivery_fee NUMERIC(10,2) NOT NULL DEFAULT 0,
      total NUMERIC(10,2) NOT NULL,
      status TEXT NOT NULL DEFAULT 'pendiente',
      payment_method TEXT NOT NULL,
      payment_location TEXT,
      is_paid BOOLEAN NOT NULL DEFAULT false,
      assigned_driver JSONB,
      waiter_name TEXT,
      created_by_waiter JSONB,
      served_by_name TEXT,
      served_by_waiter JSONB,
      kitchen_started_at TEXT,
      ready_at TEXT,
      dispatched_at TEXT,
      completed_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

function mapRow(row) {
  return {
    id: row.id,
    orderNumber: Number(row.order_number),
    type: row.type,
    ...(row.table_number ? { tableNumber: row.table_number } : {}),
    customer: row.customer,
    items: row.items,
    subtotal: Number(row.subtotal),
    deliveryFee: Number(row.delivery_fee),
    total: Number(row.total),
    status: row.status,
    paymentMethod: row.payment_method,
    ...(row.payment_location ? { paymentLocation: row.payment_location } : {}),
    isPaid: Boolean(row.is_paid),
    ...(row.assigned_driver ? { assignedDriver: row.assigned_driver } : {}),
    ...(row.waiter_name ? { waiterName: row.waiter_name } : {}),
    ...(row.created_by_waiter ? { createdByWaiter: row.created_by_waiter } : {}),
    ...(row.served_by_name ? { servedByName: row.served_by_name } : {}),
    ...(row.served_by_waiter ? { servedByWaiter: row.served_by_waiter } : {}),
    ...(row.kitchen_started_at ? { kitchenStartedAt: row.kitchen_started_at } : {}),
    ...(row.ready_at ? { readyAt: row.ready_at } : {}),
    ...(row.dispatched_at ? { dispatchedAt: row.dispatched_at } : {}),
    ...(row.completed_at ? { completedAt: row.completed_at } : {}),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function listOrders() {
  if (!pool) {
    return readFileOrders().sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }
  const { rows } = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
  return rows.map(mapRow);
}

async function getOrderByIdOrNumber(idOrNumber) {
  if (!pool) {
    const orders = readFileOrders();
    return orders.find((o) => o.id === idOrNumber || String(o.orderNumber) === String(idOrNumber)) || null;
  }

  const numeric = /^\d+$/.test(String(idOrNumber)) ? Number(idOrNumber) : -1;
  const { rows } = await pool.query(
    'SELECT * FROM orders WHERE id = $1 OR order_number = $2 LIMIT 1',
    [String(idOrNumber), numeric]
  );
  return rows[0] ? mapRow(rows[0]) : null;
}

async function createOrder(orderData) {
  const now = new Date().toISOString();
  const id = 'ord-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 5);

  if (!pool) {
    const existing = readFileOrders();
    const nextNumber = existing.length > 0 ? Math.max(...existing.map((o) => o.orderNumber || 100)) + 1 : 101;
    const newOrder = {
      ...orderData,
      id,
      orderNumber: nextNumber,
      createdAt: now,
      updatedAt: now
    };
    writeFileOrders([newOrder, ...existing]);
    return newOrder;
  }

  const { rows: maxRows } = await pool.query('SELECT COALESCE(MAX(order_number), 100)::int AS max_num FROM orders');
  const nextNumber = Number(maxRows[0].max_num) + 1;

  const newOrder = {
    ...orderData,
    id,
    orderNumber: nextNumber,
    createdAt: now,
    updatedAt: now
  };

  const { rows } = await pool.query(
    `INSERT INTO orders (
      id, order_number, type, table_number, customer, items,
      subtotal, delivery_fee, total, status, payment_method, payment_location,
      is_paid, assigned_driver, waiter_name, created_by_waiter,
      served_by_name, served_by_waiter, kitchen_started_at, ready_at,
      dispatched_at, completed_at, created_at, updated_at
    ) VALUES (
      $1,$2,$3,$4,$5,$6,
      $7,$8,$9,$10,$11,$12,
      $13,$14,$15,$16,
      $17,$18,$19,$20,
      $21,$22,$23,$24
    ) RETURNING *`,
    [
      newOrder.id,
      newOrder.orderNumber,
      newOrder.type,
      newOrder.tableNumber || null,
      JSON.stringify(newOrder.customer),
      JSON.stringify(newOrder.items),
      Number(newOrder.subtotal),
      Number(newOrder.deliveryFee || 0),
      Number(newOrder.total),
      newOrder.status || 'pendiente',
      newOrder.paymentMethod,
      newOrder.paymentLocation || null,
      Boolean(newOrder.isPaid),
      newOrder.assignedDriver ? JSON.stringify(newOrder.assignedDriver) : null,
      newOrder.waiterName || null,
      newOrder.createdByWaiter ? JSON.stringify(newOrder.createdByWaiter) : null,
      newOrder.servedByName || null,
      newOrder.servedByWaiter ? JSON.stringify(newOrder.servedByWaiter) : null,
      newOrder.kitchenStartedAt || null,
      newOrder.readyAt || null,
      newOrder.dispatchedAt || null,
      newOrder.completedAt || null,
      newOrder.createdAt,
      newOrder.updatedAt
    ]
  );

  return mapRow(rows[0]);
}

async function updateOrderStatus(orderId, status, extraData = {}) {
  const existing = await getOrderByIdOrNumber(orderId);
  if (!existing) return null;

  const now = new Date().toISOString();
  const updated = {
    ...existing,
    ...extraData,
    status: status || existing.status,
    updatedAt: now
  };

  if (updated.status === 'en_preparacion' && !updated.kitchenStartedAt) {
    updated.kitchenStartedAt = now;
  } else if (updated.status === 'listo' && !updated.readyAt) {
    updated.readyAt = now;
  } else if (updated.status === 'en_camino' && !updated.dispatchedAt) {
    updated.dispatchedAt = now;
  } else if (updated.status === 'entregado' && !updated.completedAt) {
    updated.completedAt = now;
  }

  if (!pool) {
    const orders = readFileOrders();
    const idx = orders.findIndex((o) => o.id === existing.id);
    if (idx === -1) return null;
    orders[idx] = updated;
    writeFileOrders(orders);
    return updated;
  }

  const { rows } = await pool.query(
    `UPDATE orders SET
      status = $2,
      is_paid = $3,
      assigned_driver = $4,
      waiter_name = $5,
      served_by_name = $6,
      served_by_waiter = $7,
      kitchen_started_at = $8,
      ready_at = $9,
      dispatched_at = $10,
      completed_at = $11,
      updated_at = $12
    WHERE id = $1
    RETURNING *`,
    [
      existing.id,
      updated.status,
      Boolean(updated.isPaid),
      updated.assignedDriver ? JSON.stringify(updated.assignedDriver) : null,
      updated.waiterName || null,
      updated.servedByName || null,
      updated.servedByWaiter ? JSON.stringify(updated.servedByWaiter) : null,
      updated.kitchenStartedAt || null,
      updated.readyAt || null,
      updated.dispatchedAt || null,
      updated.completedAt || null,
      updated.updatedAt
    ]
  );

  return rows[0] ? mapRow(rows[0]) : null;
}

module.exports = {
  initDb,
  listOrders,
  getOrderByIdOrNumber,
  createOrder,
  updateOrderStatus
};
