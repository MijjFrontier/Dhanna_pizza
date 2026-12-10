const express = require('express');
const crypto = require('crypto');
const cors = require('cors');
const {
  initDb,
  listStaff,
  findStaffByPin,
  createStaff,
  updateStaff,
  deleteStaff,
  upsertCustomerSession
} = require('./db');

const app = express();
const PORT = Number(process.env.PORT || 4003);
const AUTH_SECRET = process.env.AUTH_SECRET || 'dhanna-cloud-secret-2026';

app.use(cors());
app.use(express.json({ limit: '1mb' }));

function signSessionToken(payload) {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

app.get('/health', (_req, res) => {
  res.json({
    service: 'staff-service',
    status: 'ok',
    storage: process.env.DATABASE_URL ? 'postgresql' : 'local-json',
    timestamp: new Date().toISOString()
  });
});

app.get('/staff', async (_req, res) => {
  try {
    const staff = await listStaff();
    res.json({ staff });
  } catch (err) {
    console.error('[staff-service] Error listando personal:', err);
    res.status(500).json({ error: 'No se pudo obtener la lista de personal.' });
  }
});

app.post('/staff/login-pin', async (req, res) => {
  try {
    const cleanPin = String(req.body?.pin || '').trim();
    if (!cleanPin) {
      return res.status(400).json({ success: false, error: 'Por favor ingresa tu PIN.' });
    }

    const user = await findStaffByPin(cleanPin);
    if (!user) {
      return res.status(401).json({ success: false, error: 'PIN incorrecto o empleado no encontrado.' });
    }

    const token = signSessionToken({ id: user.id, role: user.role, iat: Date.now() });
    res.json({ success: true, user, token });
  } catch (err) {
    console.error('[staff-service] Error en login-pin:', err);
    res.status(500).json({ success: false, error: 'Error validando el PIN.' });
  }
});

app.post('/staff', async (req, res) => {
  try {
    const result = await createStaff(req.body || {});
    if (result.error) {
      return res.status(400).json({ success: false, error: result.error });
    }
    res.status(201).json({ success: true, user: result.user });
  } catch (err) {
    console.error('[staff-service] Error creando empleado:', err);
    res.status(500).json({ success: false, error: 'No se pudo crear el empleado.' });
  }
});

app.put('/staff/:id', async (req, res) => {
  try {
    const result = await updateStaff(req.params.id, req.body || {});
    if (result.error) {
      return res.status(result.status || 400).json({ success: false, error: result.error });
    }
    res.json({ success: true, user: result.user });
  } catch (err) {
    console.error('[staff-service] Error actualizando empleado:', err);
    res.status(500).json({ success: false, error: 'No se pudo actualizar el empleado.' });
  }
});

app.delete('/staff/:id', async (req, res) => {
  try {
    const result = await deleteStaff(req.params.id);
    if (result.error) {
      return res.status(result.status || 400).json({ success: false, error: result.error });
    }
    res.json({ success: true, deleted: true });
  } catch (err) {
    console.error('[staff-service] Error eliminando empleado:', err);
    res.status(500).json({ success: false, error: 'No se pudo eliminar el empleado.' });
  }
});

app.post('/customers/auth', async (req, res) => {
  try {
    const { email, displayName } = req.body || {};
    if (!email || !String(email).includes('@')) {
      return res.status(400).json({ error: 'Ingresa un correo electrónico válido.' });
    }
    const customer = await upsertCustomerSession(email, displayName);
    const token = signSessionToken({ uid: customer.uid, email: customer.email, iat: Date.now() });
    res.json({ customer, token });
  } catch (err) {
    console.error('[staff-service] Error autenticando cliente:', err);
    res.status(500).json({ error: 'No se pudo iniciar sesión.' });
  }
});

initDb()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`[staff-service] Escuchando en http://0.0.0.0:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('[staff-service] Error fatal al iniciar:', err);
    process.exit(1);
  });
