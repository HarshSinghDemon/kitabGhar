import sequelize from '../database/sequelize.js';
import { runBookCatalogIngestion } from '../services/bookCatalogSeeder.js';

async function main() {
  try {
    await sequelize.authenticate();
    const skipNetwork = process.argv.includes('--offline');
    const results = await runBookCatalogIngestion({ skipNetwork });
    console.log(`[SeedBooks] Ingested/verified ${results.length} curated books cleanly.`);
    for (const r of results) {
      console.log(`  - #${r.id} ${r.slug} | cover=${r.coverFile} | epub=${r.epubSource}`);
    }
    process.exit(0);
  } catch (err) {
    console.error('[SeedBooks] Failed:', err.message);
    process.exit(1);
  }
}

main();
