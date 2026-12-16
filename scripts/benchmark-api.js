import http from 'node:http';
import { performance } from 'node:perf_hooks';
import createApp from '../server/src/app.js';

const app = createApp();
const server = http.createServer(app);

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const origin = `http://127.0.0.1:${port}`;

async function measureEndpoint(name, fullPath, iterations = 100) {
  const latencies = [];
  let non5xx = 0;

  // Warmup
  await fetch(`${origin}${fullPath}`);

  const memBefore = process.memoryUsage().rss;
  const tStart = performance.now();

  const concurrency = 10;
  for (let i = 0; i < iterations; i += concurrency) {
    const batch = [];
    for (let j = 0; j < concurrency && i + j < iterations; j += 1) {
      batch.push(
        (async () => {
          const reqStart = performance.now();
          const res = await fetch(`${origin}${fullPath}`);
          await res.text();
          latencies.push(performance.now() - reqStart);
          if (res.status < 500) non5xx += 1;
        })()
      );
    }
    await Promise.all(batch);
  }

  const totalMs = performance.now() - tStart;
  const memAfter = process.memoryUsage().rss;
  latencies.sort((a, b) => a - b);
  const avg = latencies.reduce((s, v) => s + v, 0) / latencies.length;
  const p95 = latencies[Math.floor(latencies.length * 0.95)] || latencies[latencies.length - 1];
  const rps = (iterations / (totalMs / 1000)).toFixed(1);

  return {
    name,
    path: fullPath,
    iterations,
    non5xxResponses: non5xx,
    avgMs: Number(avg.toFixed(2)),
    p95Ms: Number(p95.toFixed(2)),
    maxMs: Number((latencies[latencies.length - 1] || 0).toFixed(2)),
    throughputRps: Number(rps),
    rssMb: Number((memAfter / (1024 * 1024)).toFixed(2)),
    rssDeltaMb: Number(((memAfter - memBefore) / (1024 * 1024)).toFixed(2)),
  };
}

const results = [];
results.push(await measureEndpoint('API Index Discovery (200)', '/api/v1', 100));
results.push(await measureEndpoint('Admin Docs RBAC Guard (401)', '/api/v1/admin/docs', 100));
results.push(await measureEndpoint('Joi Search Filter Guard (400)', '/api/v1/books?minPrice=abc', 100));
results.push(await measureEndpoint('Notifications Auth Guard (401)', '/api/v1/users/notifications', 100));
results.push(await measureEndpoint('Health Endpoint (DB down expected 503)', '/api/v1/health', 50));

console.log(JSON.stringify({ nodeVersion: process.version, platform: process.platform, results }, null, 2));

await new Promise((resolve) => server.close(resolve));
process.exit(0);
