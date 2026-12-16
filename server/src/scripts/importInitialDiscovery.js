import sequelize from '../database/sequelize.js';
import { discoverExternalBooks } from '../services/bookDiscoveryService.js';
import { enqueueBatchImport } from '../services/bookImportService.js';

async function main() {
  try {
    await sequelize.authenticate();

    const queries = [
      { provider: 'google_books', q: 'software architecture javascript', limit: 12 },
      { provider: 'open_library', q: 'astrophysics cosmos', limit: 12 },
      { provider: 'gutendex', q: 'adventure', limit: 12 },
    ];

    let totalDiscovered = 0;
    let totalImported = 0;
    let totalSkipped = 0;
    let totalFailed = 0;

    for (const query of queries) {
      const found = await discoverExternalBooks(query);
      totalDiscovered += found.items.length;
      const batch = await enqueueBatchImport({
        items: found.items,
        provider: query.provider,
        runSync: true,
      });
      totalImported += batch.importedItems;
      totalSkipped += batch.skippedDuplicates;
      totalFailed += batch.failedItems;
      console.log(
        `[DiscoveryImport] ${query.provider} ("${query.q}"): discovered=${found.items.length}, imported=${batch.importedItems}, skipped=${batch.skippedDuplicates}, failed=${batch.failedItems}`
      );
    }

    console.log(
      `[DiscoveryImport] TOTALS: discovered=${totalDiscovered}, imported=${totalImported}, skipped_duplicates=${totalSkipped}, failed=${totalFailed}`
    );
    process.exit(0);
  } catch (err) {
    console.error('[DiscoveryImport] Failed:', err.message);
    process.exit(1);
  }
}

main();
