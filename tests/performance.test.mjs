// Card pages must stay fast as the archive grows. These checks run the real data, and a copy of it
// ten times larger (vite/stressData.js), through the code every card page uses.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, test } from 'node:test';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { multiplySites } from '../vite/stressData.js';

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' });
const { getAllSites } = await server.ssrLoadModule('/src/services/siteService.js');
const { normalizeSites } = await server.ssrLoadModule('/src/utils/siteAdapter.js');
const { isVisibleCard } = await server.ssrLoadModule('/src/utils/cardReadiness.js');
const { approvedCover } = await server.ssrLoadModule('/src/utils/coverApproval.js');
const F = await server.ssrLoadModule('/src/utils/filterSites.js');
const { relevanceRank } = F;
const { default: ResponsiveImage } = await server.ssrLoadModule('/src/components/common/ResponsiveImage.jsx');
after(async () => { await server.close(); });

const raw = JSON.parse(readFileSync(new URL('../src/data/sites.json', import.meta.url), 'utf8'));
const sites = getAllSites();
const filters = (extra) => ({ ...F.EMPTY_FILTERS, ...extra });

function median(fn, runs = 7) {
  fn();
  const times = [];
  for (let i = 0; i < runs; i += 1) {
    const start = performance.now();
    fn();
    times.push(performance.now() - start);
  }
  return times.sort((a, b) => a - b)[Math.floor(runs / 2)];
}

test('stress copies are full cards: same visibility and approved covers as the originals', () => {
  const tripled = multiplySites(raw, 3);
  assert.equal(new Set(tripled.map((record) => record.id)).size, tripled.length, 'every copy has its own id');
  const visible = normalizeSites(tripled).filter((_, index) => isVisibleCard(tripled[index]));
  assert.equal(visible.length, sites.length * 3);
  const covers = visible.filter((site) => approvedCover(site)).length;
  assert.equal(covers, sites.filter((site) => approvedCover(site)).length * 3);
});

test('relevance order is unchanged by ranking each card once', () => {
  for (const q of ['m', 'mosque', 'qala', 'جامع', 'tell al']) {
    const matched = F.applyFilters(sites, filters({ q }));
    const expected = [...matched].sort((a, b) => relevanceRank(a, q) - relevanceRank(b, q) || a.name.localeCompare(b.name));
    assert.deepEqual(F.sortSites(matched, filters({ q })).map((site) => site.id), expected.map((site) => site.id), q);
  }
});

test('facet counts match a full filter run for each facet', () => {
  for (const extra of [{ q: 'mosque' }, { q: 'church', governorates: ['nineveh'] }, { q: 'a', has3D: 'yes' }]) {
    const facets = F.getFacets(sites, filters(extra));
    for (const option of facets.governorates) {
      const expected = F.applyFilters(sites, filters({ ...extra, governorates: [option.id] })).length;
      if (!extra.governorates) assert.equal(option.count, expected, `${JSON.stringify(extra)} ${option.id}`);
    }
    for (const flag of facets.flags) {
      assert.equal(flag.count, F.applyFilters(sites, filters(extra)).filter(F.FLAG_FILTERS.find((f) => f.id === flag.id).test).length);
    }
  }
});

test('one search keystroke stays under 60 ms with ten times the cards', () => {
  const big = normalizeSites(multiplySites(raw, 10));
  assert.ok(big.length > 6000);
  for (const q of ['m', 'mosque baghdad']) {
    const f = filters({ q });
    const ms = median(() => { F.sortSites(F.applyFilters(big, f), f); F.getFacets(big, f); });
    assert.ok(ms < 60, `"${q}": ${ms.toFixed(1)} ms for ${big.length} cards`);
  }
});

test('card images reserve their space, load lazily and never fetch more than 640 px', () => {
  const site = sites.find((candidate) => approvedCover(candidate)?.variants);
  const cover = approvedCover(site);
  const lazy = renderToStaticMarkup(createElement(ResponsiveImage, { image: cover, alt: site.name, role: 'card' }));
  assert.match(lazy, /loading="lazy"/);
  assert.match(lazy, /decoding="async"/);
  assert.match(lazy, new RegExp(`width="${cover.variants.width}" height="${cover.variants.height}"`));
  assert.match(lazy, /sizes="/);
  const widths = [...lazy.matchAll(/-(\d+)\.(?:avif|webp|jpeg) /g)].map((m) => Number(m[1]));
  assert.ok(widths.length > 0 && widths.every((width) => width <= 640), widths.join(','));
  const eager = renderToStaticMarkup(createElement(ResponsiveImage, { image: cover, alt: site.name, role: 'card', priority: true }));
  assert.match(eager, /loading="eager"/);
});

test('every card that shows a photograph has optimized renditions', () => {
  const missing = sites.filter((site) => approvedCover(site) && !approvedCover(site).variants?.base).map((site) => site.id);
  assert.deepEqual(missing, [], 'a cover without renditions would load the full original in the grid');
});
