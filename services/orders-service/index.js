const express = require('express');
const cors = require('cors');
const {
  initDb,
  listOrders,
  getOrderByIdOrNumber,
  createOrder,
  updateOrderStatus
} = require('./db');

const app = express();
const PORT = Number(process.env.PORT || 4002);

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Clientes conectados por Server-Sent Events (SSE)
const sseClients = new Set();

async function broadcastOrders() {
  if (sseClients.size === 0) return;
  try {
    const orders = await listOrders();
    const payload = `data: ${JSON.stringify({ type: 'ORDERS_UPDATED', orders })}\n\n`;
    for (const res of sseClients) {
      res.write(payload);
    }
  } catch (err) {
    console.error('[orders-service] Error enviando broadcast SSE:', err);
  }
}

app.get('/health', (_req, res) => {
  res.json({
    service: 'orders-service',
    status: 'ok',
    storage: process.env.DATABASE_URL ? 'postgresql' : 'local-json',
    connectedClients: sseClients.size,
    timestamp: new Date().toISOString()
  });
});

app.get('/orders/stream', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  sseClients.add(res);

  try {
    const orders = await listOrders();
    res.write(`data: ${JSON.stringify({ type: 'ORDERS_SNAPSHOT', orders })}\n\n`);
  } catch {
    res.write(`data: ${JSON.stringify({ type: 'ORDERS_SNAPSHOT', orders: [] })}\n\n`);
  }

  const heartbeat = setInterval(() => {
    res.write(': ping\n\n');
  }, 20000);

  req.on('close', () => {
    clearInterval(heartbeat);
    sseClients.delete(res);
  });
});

app.get('/orders', async (_req, res) => {
  try {
    const orders = await listOrders();
    res.json({ orders });
  } catch (err) {
    console.error('[orders-service] Error listando pedidos:', err);
    res.status(500).json({ error: 'No se pudieron obtener las comandas.' });
  }
});

app.get('/orders/:idOrNumber', async (req, res) => {
  try {
    const order = await getOrderByIdOrNumber(req.params.idOrNumber);
    if (!order) {
      return res.status(404).json({ error: 'Pedido no encontrado.' });
    }
    res.json({ order });
  } catch (err) {
    console.error('[orders-service] Error buscando pedido:', err);
    res.status(500).json({ error: 'Error consultando el pedido.' });
  }
});

app.post('/orders', async (req, res) => {
  try {
    const payload = req.body;
    if (!payload?.customer || !Array.isArray(payload?.items) || payload.items.length === 0) {
      return res.status(400).json({ error: 'Datos del cliente e ítems son obligatorios.' });
    }

    const order = await createOrder(payload);
    await broadcastOrders();

    // Notificar de manera no bloqueante al servicio Lambda de comprobantes si está configurado
    const lambdaUrl = process.env.RECEIPT_LAMBDA_URL;
    if (lambdaUrl) {
      fetch(lambdaUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order })
      }).catch((err) => {
        console.warn('[orders-service] Aviso llamando a receipt-lambda:', err.message);
      });
    }

    res.status(201).json({ order });
  } catch (err) {
    console.error('[orders-service] Error creando pedido:', err);
    res.status(500).json({ error: 'No se pudo registrar el pedido.' });
  }
});

app.patch('/orders/:id/status', async (req, res) => {
  try {
    const { status, extraData } = req.body || {};
    const updated = await updateOrderStatus(req.params.id, status, extraData || {});
    if (!updated) {
      return res.status(404).json({ error: 'Pedido no encontrado.' });
    }
    await broadcastOrders();
    res.json({ order: updated });
  } catch (err) {
    console.error('[orders-service] Error actualizando estado:', err);
    res.status(500).json({ error: 'No se pudo actualizar el estado del pedido.' });
  }
});

initDb()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`[orders-service] Escuchando en http://0.0.0.0:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('[orders-service] Error fatal al iniciar:', err);
    process.exit(1);
  });
