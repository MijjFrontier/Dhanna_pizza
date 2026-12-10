const http = require('http');
const { handler } = require('./index');

const PORT = Number(process.env.PORT || 4004);

const server = http.createServer((req, res) => {
  const chunks = [];
  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', async () => {
    const body = Buffer.concat(chunks).toString('utf8');
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    const lambdaEvent = {
      rawPath: url.pathname,
      httpMethod: req.method,
      requestContext: { http: { method: req.method, path: url.pathname } },
      headers: req.headers,
      body
    };

    const result = await handler(lambdaEvent);
    res.writeHead(result.statusCode || 200, result.headers || { 'Content-Type': 'application/json' });
    res.end(result.body || '');
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[receipt-lambda] Emulador HTTP Lambda escuchando en http://0.0.0.0:${PORT}`);
});
