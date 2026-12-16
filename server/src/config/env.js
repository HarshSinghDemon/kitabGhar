import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, '..', '..');
const repoRoot = path.resolve(serverRoot, '..');

// Prefer server/.env, fallback to root .env if present
const envCandidates = [
  path.join(serverRoot, '.env'),
  path.join(repoRoot, '.env'),
];

for (const envPath of envCandidates) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath, override: false });
  }
}

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const toBool = (value, fallback = false) => {
  if (value === undefined) return fallback;
  return String(value).toLowerCase() === 'true';
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  appName: process.env.APP_NAME || 'KitabGhar',
  appVersion: process.env.APP_VERSION || '1.0.0',

  port: toInt(process.env.PORT, 5000),
  host: process.env.HOST || '0.0.0.0',
  apiPrefix: process.env.API_PREFIX || '/api/v1',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  corsOrigins: [
    ...(process.env.CORS_ORIGINS || 'http://localhost:5173')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
    ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
      : []),
  ],

  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: toInt(process.env.DB_PORT, 3306),
    name: process.env.DB_NAME || 'kitabghar_db',
    user: process.env.DB_USER || 'kitabghar_user',
    password: process.env.DB_PASSWORD || '',
    dialect: process.env.DB_DIALECT || 'mysql',
    logging: toBool(process.env.DB_LOGGING, false),
    pool: {
      max: toInt(process.env.DB_POOL_MAX, 10),
      min: toInt(process.env.DB_POOL_MIN, 0),
      acquire: toInt(process.env.DB_POOL_ACQUIRE, 30000),
      idle: toInt(process.env.DB_POOL_IDLE, 10000),
    },
  },

  jwt: {
    accessSecret:
      process.env.JWT_ACCESS_SECRET ||
      (process.env.NODE_ENV === 'production' ? '' : 'kitabghar-dev-ephemeral-access-key'),
    refreshSecret:
      process.env.JWT_REFRESH_SECRET ||
      (process.env.NODE_ENV === 'production' ? '' : 'kitabghar-dev-ephemeral-refresh-key'),
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  security: {
    bcryptSaltRounds: toInt(process.env.BCRYPT_SALT_ROUNDS, 12),
  },

  uploads: {
    dir:
      process.env.UPLOAD_DIR
        ? path.resolve(serverRoot, process.env.UPLOAD_DIR)
        : process.env.VERCEL === '1'
          ? '/tmp/kitabghar-uploads'
          : path.resolve(serverRoot, './uploads'),
    maxFileSizeMb: toInt(process.env.MAX_FILE_SIZE_MB, 50),
    allowedFormats: (process.env.ALLOWED_EBOOK_FORMATS || 'pdf,epub,mobi')
      .split(',')
      .map((fmt) => fmt.trim().toLowerCase())
      .filter(Boolean),
  },
};

export function validateSecurityConfig() {
  if (env.isProduction) {
    const required = [
      ['DB_PASSWORD', env.db.password],
      ['JWT_ACCESS_SECRET', env.jwt.accessSecret],
      ['JWT_REFRESH_SECRET', env.jwt.refreshSecret],
    ];
    const missing = required.filter(([, val]) => !val).map(([name]) => name);
    if (missing.length > 0) {
      throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
    }
  }
}

export default env;
