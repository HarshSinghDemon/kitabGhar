import env from '../config/env.js';
import { testDatabaseConnection } from '../database/sequelize.js';

export async function getSystemHealth() {
  let database = {
    status: 'disconnected',
    dialect: env.db.dialect,
    host: env.db.host,
    port: env.db.port,
    database: env.db.name,
  };

  try {
    await testDatabaseConnection();
    database = {
      ...database,
      status: 'connected',
    };
  } catch (error) {
    database = {
      ...database,
      status: 'disconnected',
      error: env.isProduction ? 'Database unreachable' : error.message,
    };
  }

  const healthy = database.status === 'connected';

  return {
    status: healthy ? 'ok' : 'degraded',
    service: env.appName,
    version: env.appVersion,
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    workflows: {
      digitalStorefront: 'configured',
      institutionalLibrary: 'configured',
    },
    database,
  };
}

export default getSystemHealth;
