import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const processes = [
  { name: 'menu-service', cmd: 'node', args: ['index.js'], cwd: path.join(rootDir, 'services', 'menu-service') },
  { name: 'orders-service', cmd: 'node', args: ['index.js'], cwd: path.join(rootDir, 'services', 'orders-service') },
  { name: 'staff-service', cmd: 'node', args: ['index.js'], cwd: path.join(rootDir, 'services', 'staff-service') },
  { name: 'receipt-lambda', cmd: 'node', args: ['local-server.js'], cwd: path.join(rootDir, 'services', 'receipt-lambda') },
  { name: 'api-gateway', cmd: 'node', args: ['gateway/dev-gateway.mjs'], cwd: rootDir }
];

const children = [];

for (const proc of processes) {
  const child = spawn(proc.cmd, proc.args, {
    cwd: proc.cwd,
    stdio: 'inherit',
    env: {
      ...process.env,
      RECEIPT_LAMBDA_URL: process.env.RECEIPT_LAMBDA_URL || 'http://127.0.0.1:4004/receipt'
    }
  });
  child.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${proc.name}] finalizó con código ${code}`);
    }
  });
  children.push(child);
}

function shutdown() {
  for (const child of children) {
    child.kill();
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
