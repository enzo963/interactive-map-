// Search and filter timing for the card pages (npm run check:perf).
// HB_STRESS=10 npm run check:perf measures the same on an archive ten times larger (vite/stressData.js).
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' });
const started = performance.now();
const { getAllSites } = await server.ssrLoadModule('/src/services/siteService.js');
const F = await server.ssrLoadModule('/src/utils/filterSites.js');
const sites = getAllSites();
const loadMs = Math.round(performance.now() - started);

const average = (fn, runs = 5) => {
  fn();
  const start = performance.now();
  for (let i = 0; i < runs; i += 1) fn();
  return Number(((performance.now() - start) / runs).toFixed(1));
};

console.log(`${sites.length} cards, loaded and normalized in ${loadMs} ms (includes Vite's module transform)`);
for (const q of ['m', 'mosque', 'mosque baghdad']) {
  const f = { ...F.EMPTY_FILTERS, q };
  const results = average(() => F.sortSites(F.applyFilters(sites, f), f));
  const facets = average(() => F.getFacets(sites, f));
  console.log(`"${q}": results ${results} ms, filter counts ${facets} ms, one keystroke ≈ ${(results + facets).toFixed(1)} ms`);
}
await server.close();
