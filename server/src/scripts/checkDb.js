import env from '../config/env.js';
import { closeDatabaseConnection, testDatabaseConnection } from '../database/sequelize.js';

async function main() {
  try {
    await testDatabaseConnection();
    console.log(`OK: Connected to MySQL at ${env.db.host}:${env.db.port}/${env.db.name}`);
    await closeDatabaseConnection();
    process.exit(0);
  } catch (error) {
    console.error(`ERROR: Failed to connect to MySQL at ${env.db.host}:${env.db.port}/${env.db.name}`);
    console.error(error.message);
    process.exit(1);
  }
}

main();
