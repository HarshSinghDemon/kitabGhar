import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Sequelize } from 'sequelize';
import { SequelizeStorage, Umzug } from 'umzug';
import sequelize from './sequelize.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const migrationsDir = path.join(__dirname, '..', 'migrations');

export const migrator = new Umzug({
  migrations: {
    glob: ['*.js', { cwd: migrationsDir }],
    resolve: ({ name, path: filePath, context }) => {
      const load = async () => import(pathToFileURL(filePath).href);
      return {
        name,
        up: async () => {
          const migration = await load();
          return migration.up({ context, Sequelize });
        },
        down: async () => {
          const migration = await load();
          return migration.down({ context, Sequelize });
        },
      };
    },
  },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize, tableName: 'SequelizeMeta' }),
  logger: console,
});

async function runCli() {
  const command = process.argv[2] || 'status';

  try {
    await sequelize.authenticate();

    if (command === 'up') {
      const executed = await migrator.up();
      console.log(`[Migrator] Executed ${executed.length} migration(s).`);
    } else if (command === 'down') {
      const reverted = await migrator.down();
      console.log(`[Migrator] Reverted ${reverted.length} migration(s).`);
    } else if (command === 'status') {
      const [executed, pending] = await Promise.all([migrator.executed(), migrator.pending()]);
      console.log('[Migrator] Executed:', executed.map((m) => m.name));
      console.log('[Migrator] Pending:', pending.map((m) => m.name));
    } else {
      console.error(`Unknown command "${command}". Use: up | down | status`);
      process.exitCode = 1;
    }
  } catch (error) {
    console.error('[Migrator] Error:', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runCli();
}

export default migrator;
