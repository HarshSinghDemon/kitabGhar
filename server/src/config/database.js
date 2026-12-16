import env from './env.js';

export const databaseConfig = {
  host: env.db.host,
  port: env.db.port,
  database: env.db.name,
  username: env.db.user,
  password: env.db.password,
  dialect: env.db.dialect,
  logging: env.db.logging ? (sql) => console.log(`[Sequelize] ${sql}`) : false,
  pool: env.db.pool,
  define: {
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',
  },
  dialectOptions: {
    charset: 'utf8mb4',
    decimalNumbers: true,
    ...(process.env.DB_SSL === 'true'
      ? { ssl: { rejectUnauthorized: true } }
      : { allowPublicKeyRetrieval: true }),
  },
};

export default databaseConfig;
