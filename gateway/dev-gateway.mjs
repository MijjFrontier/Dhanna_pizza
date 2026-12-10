import http from 'http';

const PORT = Number(process.env.GATEWAY_PORT || 8080);

const ROUTES = [
  { prefix: '/api/menu', target: process.env.MENU_SERVICE_URL || 'http://127.0.0.1:4001' },
  { prefix: '/api/orders', target: process.env.ORDERS_SERVICE_URL || 'http://127.0.0.1:4002' },
  { prefix: '/api/staff', target: process.env.STAFF_SERVICE_URL || 'http://127.0.0.1:4003' },
  { prefix: '/api/customers', target: process.env.STAFF_SERVICE_URL || 'http://127.0.0.1:4003' },
  { prefix: '/api/receipt', target: process.env.RECEIPT_LAMBDA_URL || 'http://127.0.0.1:4004' }
];

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const reqUrl = req.url || '/';

  if (reqUrl === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ gateway: 'node-dev-api-gateway', status: 'ok', timestamp: new Date().toISOString() }));
    return;
  }

  const match = ROUTES.find((r) => reqUrl.startsWith(r.prefix));
  if (!match) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: `Ruta no encontrada en API Gateway: ${reqUrl}` }));
    return;
  }

  const targetUrl = new URL(reqUrl.replace(/^\/api/, ''), match.target);
  const proxyReq = http.request(
    targetUrl,
    {
      method: req.method,
      headers: {
        ...req.headers,
        host: targetUrl.host
      }
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    }
  );

  proxyReq.on('error', (err) => {
    if (!res.headersSent) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
    }
    res.end(JSON.stringify({ error: 'Microservicio no disponible', detail: err.message }));
  });

  req.pipe(proxyReq, { end: true });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[api-gateway] Escuchando en http://localhost:${PORT}/api`);
});
