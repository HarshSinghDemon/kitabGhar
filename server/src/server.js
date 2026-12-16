import createApp from './app.js';
import env, { validateSecurityConfig } from './config/env.js';
import { closeDatabaseConnection, testDatabaseConnection } from './database/sequelize.js';

validateSecurityConfig();

const app = createApp();

async function startServer() {
  try {
    await testDatabaseConnection();
    console.log(`[Database] Connected to MySQL (${env.db.host}:${env.db.port}/${env.db.name})`);
  } catch (error) {
    console.warn(`[Database] Warning: MySQL not reachable at startup (${error.message}). Health check will report degraded status.`);
  }

  const server = app.listen(env.port, env.host, () => {
    console.log(`[Server] ${env.appName} API listening on http://${env.host}:${env.port}${env.apiPrefix}`);
  });

  const shutdown = async (signal) => {
    console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      try {
        await closeDatabaseConnection();
        console.log('[Database] Connection pool closed.');
      } catch (err) {
        console.error('[Database] Error closing connection:', err.message);
      }
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
