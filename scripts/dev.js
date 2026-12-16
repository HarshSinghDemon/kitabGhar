import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const children = [
  {
    name: 'server',
    color: '\x1b[35m',
    proc: spawn(npmCmd, ['--prefix', path.join(rootDir, 'server'), 'run', 'dev'], {
      cwd: rootDir,
      stdio: ['inherit', 'pipe', 'pipe'],
      shell: process.platform === 'win32',
    }),
  },
  {
    name: 'client',
    color: '\x1b[36m',
    proc: spawn(npmCmd, ['--prefix', path.join(rootDir, 'client'), 'run', 'dev'], {
      cwd: rootDir,
      stdio: ['inherit', 'pipe', 'pipe'],
      shell: process.platform === 'win32',
    }),
  },
];

const reset = '\x1b[0m';
let shuttingDown = false;

function prefixStream(stream, label, color, target) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      target.write(`${color}[${label}]${reset} ${line}\n`);
    }
  });
  stream.on('end', () => {
    if (buffer) target.write(`${color}[${label}]${reset} ${buffer}\n`);
  });
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.proc.killed) {
      child.proc.kill('SIGTERM');
    }
  }
  setTimeout(() => process.exit(exitCode), 400);
}

for (const child of children) {
  prefixStream(child.proc.stdout, child.name, child.color, process.stdout);
  prefixStream(child.proc.stderr, child.name, child.color, process.stderr);
  child.proc.on('exit', (code) => {
    if (!shuttingDown && code && code !== 0) {
      console.error(`[dev] ${child.name} exited with code ${code}`);
      shutdown(code);
    }
  });
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
