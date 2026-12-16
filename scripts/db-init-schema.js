import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const require = createRequire(path.join(rootDir, 'server', 'package.json'));

const dotenv = require('dotenv');
const mysql = require('mysql2/promise');

for (const candidate of [path.join(rootDir, 'server', '.env'), path.join(rootDir, '.env')]) {
  if (fs.existsSync(candidate)) {
    dotenv.config({ path: candidate, override: false });
  }
}

const host = process.env.DB_HOST || '127.0.0.1';
const port = Number.parseInt(process.env.DB_PORT || '3306', 10);
const dbName = process.env.DB_NAME || 'kitabghar_db';
const dbUser = process.env.DB_USER || 'kitabghar_user';
const dbPassword = process.env.DB_PASSWORD || '';
const rootPassword = process.env.DB_ROOT_PASSWORD || '';

async function ensureDatabaseAndUser() {
  // First check if the application user can already connect to the target database
  try {
    const appConn = await mysql.createConnection({
      host,
      port,
      user: dbUser,
      password: dbPassword,
      database: dbName,
    });
    await appConn.end();
    console.log(`Database '${dbName}' and user '${dbUser}' already verified.`);
    return;
  } catch {
    // Fall through to root bootstrap
  }

  let rootConn = null;
  for (const candidateRootPass of ['', rootPassword]) {
    try {
      rootConn = await mysql.createConnection({ host, port, user: 'root', password: candidateRootPass });
      break;
    } catch {
      rootConn = null;
    }
  }

  if (!rootConn) {
    throw new Error(
      `Unable to bootstrap MySQL database '${dbName}'. Verify MySQL is running and check DB_USER / DB_ROOT_PASSWORD.`
    );
  }

  try {
    await rootConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName.replace(/`/g, '')}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );

    if (dbUser && dbUser !== 'root') {
      const escapedUser = dbUser.replace(/'/g, "''");
      const escapedPass = dbPassword.replace(/'/g, "''");
      for (const userHost of ['127.0.0.1', 'localhost', '%']) {
        await rootConn.query(
          `CREATE USER IF NOT EXISTS '${escapedUser}'@'${userHost}' IDENTIFIED BY '${escapedPass}'`
        );
        await rootConn.query(
          `ALTER USER '${escapedUser}'@'${userHost}' IDENTIFIED BY '${escapedPass}'`
        );
        await rootConn.query(
          `GRANT ALL PRIVILEGES ON \`${dbName.replace(/`/g, '')}\`.* TO '${escapedUser}'@'${userHost}'`
        );
      }
      await rootConn.query('FLUSH PRIVILEGES');
    }
    console.log(`Bootstrapped MySQL database '${dbName}' and user '${dbUser}' successfully.`);
  } finally {
    await rootConn.end();
  }
}

ensureDatabaseAndUser().catch((err) => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
