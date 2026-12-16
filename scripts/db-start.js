import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

function isPortOpen(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host });
    socket.setTimeout(1000);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
  });
}

function findLocalMysqld() {
  const localAppData = process.env.LOCALAPPDATA || '';
  const candidateRoots = [
    path.join(localAppData, 'KitabGhar', 'mysql-8.4.9'),
    'C:\\Program Files\\MySQL\\MySQL Server 8.4',
    'C:\\Program Files\\MySQL\\MySQL Server 8.0',
  ];

  for (const root of candidateRoots) {
    if (!root || !fs.existsSync(root)) continue;
    const direct = path.join(root, 'bin', 'mysqld.exe');
    if (fs.existsSync(direct)) return direct;

    // Search nested Program Files / MySQL layout from msiexec /a extraction
    const stack = [root];
    while (stack.length > 0) {
      const dir = stack.pop();
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) stack.push(full);
        else if (entry.name.toLowerCase() === 'mysqld.exe') return full;
      }
    }
  }
  return null;
}

const foreground = process.argv.includes('--foreground');

if (await isPortOpen(3306)) {
  console.log('MySQL is already listening on 127.0.0.1:3306.');
  process.exit(0);
}

// 1. Try Docker Compose if docker CLI is available
let hasDocker = false;
try {
  execFileSync('docker', ['--version'], { stdio: 'ignore' });
  hasDocker = true;
} catch {
  hasDocker = false;
}

if (hasDocker) {
  console.log('Starting MySQL via Docker Compose (`docker compose up -d mysql`)...');
  execFileSync('docker', ['compose', 'up', '-d', 'mysql'], { stdio: 'inherit' });
  process.exit(0);
}

// 2. Fallback to local portable MySQL 8.4 binary in %LOCALAPPDATA%\KitabGhar
const mysqldPath = findLocalMysqld();
if (!mysqldPath) {
  console.error(
    'Neither Docker nor local MySQL was found. Install Docker Desktop (`docker compose up -d mysql`) or MySQL 8.4.'
  );
  process.exit(1);
}

const binDir = path.dirname(mysqldPath);
const mysqlBaseDir = path.dirname(binDir);
const dataDir = path.join(process.env.LOCALAPPDATA || path.dirname(mysqlBaseDir), 'KitabGhar', 'mysql-data');

if (!fs.existsSync(path.join(dataDir, 'mysql'))) {
  fs.mkdirSync(dataDir, { recursive: true });
  console.log(`Initializing MySQL 8.4 data directory at ${dataDir}...`);
  execFileSync(
    mysqldPath,
    [`--basedir=${mysqlBaseDir}`, `--datadir=${dataDir}`, '--initialize-insecure'],
    { stdio: 'inherit' }
  );
}

console.log(`Starting local MySQL 8.4 daemon (${mysqldPath}) on 127.0.0.1:3306...`);
if (foreground) {
  const fgChild = spawn(
    mysqldPath,
    [
      `--basedir=${mysqlBaseDir}`,
      `--datadir=${dataDir}`,
      '--port=3306',
      '--bind-address=127.0.0.1',
      '--console',
    ],
    { stdio: 'inherit' }
  );
  fgChild.on('exit', (code) => process.exit(code ?? 0));
  process.on('SIGINT', () => fgChild.kill('SIGINT'));
  process.on('SIGTERM', () => fgChild.kill('SIGTERM'));
} else {
  const logOut = fs.openSync(path.join(dataDir, 'kitabghar-mysqld.log'), 'a');
  const child = spawn(
    mysqldPath,
    [
      `--basedir=${mysqlBaseDir}`,
      `--datadir=${dataDir}`,
      '--port=3306',
      '--bind-address=127.0.0.1',
      '--console',
    ],
    {
      detached: true,
      stdio: ['ignore', logOut, logOut],
    }
  );
  child.unref();

  for (let i = 0; i < 30; i += 1) {
    if (await isPortOpen(3306)) {
      console.log('MySQL 8.4 is ready on 127.0.0.1:3306.');
      process.exit(0);
    }
    await new Promise((r) => setTimeout(r, 1000));
  }

  console.error('Timed out waiting for MySQL 8.4 to listen on 127.0.0.1:3306.');
  process.exit(1);
}
