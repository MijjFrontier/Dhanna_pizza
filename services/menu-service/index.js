const express = require('express');
const cors = require('cors');
const {
  initDb,
  listMenuItems,
  upsertMenuItem,
  setAvailability,
  deleteMenuItem,
  replaceMenu
} = require('./db');

const app = express();
const PORT = Number(process.env.PORT || 4001);

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({
    service: 'menu-service',
    status: 'ok',
    storage: process.env.DATABASE_URL ? 'postgresql' : 'local-json',
    timestamp: new Date().toISOString()
  });
});

app.get('/menu', async (_req, res) => {
  try {
    const items = await listMenuItems();
    res.json({ items });
  } catch (err) {
    console.error('[menu-service] Error listando menú:', err);
    res.status(500).json({ error: 'No se pudo obtener la carta.' });
  }
});

app.put('/menu', async (req, res) => {
  try {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const saved = await replaceMenu(items);
    res.json({ items: saved });
  } catch (err) {
    console.error('[menu-service] Error reemplazando menú:', err);
    res.status(500).json({ error: 'No se pudo actualizar la carta.' });
  }
});

app.post('/menu', async (req, res) => {
  try {
    const payload = req.body;
    if (!payload?.name || payload.basePrice === undefined) {
      return res.status(400).json({ error: 'name y basePrice son obligatorios.' });
    }
    const item = {
      ...payload,
      id: payload.id || `item-${Date.now()}`
    };
    const saved = await upsertMenuItem(item);
    res.status(201).json({ item: saved });
  } catch (err) {
    console.error('[menu-service] Error creando plato:', err);
    res.status(500).json({ error: 'No se pudo crear el plato.' });
  }
});

app.put('/menu/:id', async (req, res) => {
  try {
    const item = { ...req.body, id: req.params.id };
    const saved = await upsertMenuItem(item);
    res.json({ item: saved });
  } catch (err) {
    console.error('[menu-service] Error actualizando plato:', err);
    res.status(500).json({ error: 'No se pudo actualizar el plato.' });
  }
});

app.patch('/menu/:id/availability', async (req, res) => {
  try {
    const updated = await setAvailability(req.params.id, req.body?.available);
    if (!updated) {
      return res.status(404).json({ error: 'Plato no encontrado.' });
    }
    res.json({ item: updated });
  } catch (err) {
    console.error('[menu-service] Error cambiando disponibilidad:', err);
    res.status(500).json({ error: 'No se pudo actualizar la disponibilidad.' });
  }
});

app.delete('/menu/:id', async (req, res) => {
  try {
    const deleted = await deleteMenuItem(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Plato no encontrado.' });
    }
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    console.error('[menu-service] Error eliminando plato:', err);
    res.status(500).json({ error: 'No se pudo eliminar el plato.' });
  }
});

initDb()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`[menu-service] Escuchando en http://0.0.0.0:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('[menu-service] Error fatal al iniciar:', err);
    process.exit(1);
  });
