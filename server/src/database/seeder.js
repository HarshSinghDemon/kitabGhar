import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Sequelize } from 'sequelize';
import { SequelizeStorage, Umzug } from 'umzug';
import sequelize from './sequelize.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const seedersDir = path.join(__dirname, '..', 'seeders');

export const seeder = new Umzug({
  migrations: {
    glob: ['*.js', { cwd: seedersDir }],
    resolve: ({ name, path: filePath, context }) => {
      const load = async () => import(pathToFileURL(filePath).href);
      return {
        name,
        up: async () => {
          const seed = await load();
          return seed.up({ context, Sequelize });
        },
        down: async () => {
          const seed = await load();
          return seed.down({ context, Sequelize });
        },
      };
    },
  },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize, tableName: 'SequelizeData' }),
  logger: console,
});

async function runCli() {
  const command = process.argv[2] || 'status';

  try {
    await sequelize.authenticate();

    if (command === 'up') {
      const executed = await seeder.up();
      console.log(`[Seeder] Executed ${executed.length} seeder(s).`);
    } else if (command === 'down') {
      const reverted = await seeder.down({ to: 0 });
      console.log(`[Seeder] Reverted ${reverted.length} seeder(s).`);
    } else if (command === 'status') {
      const [executed, pending] = await Promise.all([seeder.executed(), seeder.pending()]);
      console.log('[Seeder] Executed:', executed.map((s) => s.name));
      console.log('[Seeder] Pending:', pending.map((s) => s.name));
    } else {
      console.error(`Unknown command "${command}". Use: up | down | status`);
      process.exitCode = 1;
    }
  } catch (error) {
    console.error('[Seeder] Error:', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runCli();
}

export default seeder;
