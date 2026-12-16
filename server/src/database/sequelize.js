import { Sequelize } from 'sequelize';
import databaseConfig from '../config/database.js';

export const sequelize = new Sequelize(
  databaseConfig.database,
  databaseConfig.username,
  databaseConfig.password,
  {
    host: databaseConfig.host,
    port: databaseConfig.port,
    dialect: databaseConfig.dialect,
    logging: databaseConfig.logging,
    pool: databaseConfig.pool,
    define: databaseConfig.define,
    dialectOptions: databaseConfig.dialectOptions,
  }
);

export async function testDatabaseConnection() {
  await sequelize.authenticate();
  return true;
}

export async function closeDatabaseConnection() {
  await sequelize.close();
}

export default sequelize;
