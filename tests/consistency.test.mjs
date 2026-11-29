// The archive's house style (scripts/check-consistency.mjs), the era-based period filter
// (src/data/periods.js) and card dates in every interface language (src/i18n/dates.js).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, test } from 'node:test';
import { createServer } from 'vite';
import { checkRecord, sourceNameConflicts } from '../scripts/check-consistency.mjs';
import { ERAS, erasOf } from '../src/data/periods.js';
import { translateDate } from '../src/i18n/dates.js';
import { formatYearLabel, parseYear } from '../src/utils/siteYears.js';

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' });
const { getAllSites } = await server.ssrLoadModule('/src/services/siteService.js');
const F = await server.ssrLoadModule('/src/utils/filterSites.js');
after(async () => { await server.close(); });

const records = JSON.parse(readFileSync(new URL('../src/data/sites.json', import.meta.url), 'utf8'));
const sites = getAllSites();
const filters = (extra) => ({ ...F.EMPTY_FILTERS, ...extra });

test('every record follows the house style', () => {
  const problems = records.flatMap((record) => checkRecord(record).map((p) => `${record.id} ${p.field}: ${p.message}`));
  assert.deepEqual(problems, []);
  assert.deepEqual(sourceNameConflicts(records), {}, 'one link, one name');
});

test('the style check catches each kind of slip', () => {
  const record = {
    name: 'al-Example  Mosque.', description: 'Built c. 100 CE with a "tower"', period: 'Abbasid?', estimated_year: 'c. 100 BCE',
    coverImage: { credit: 'User:Someone', license: 'CC BY-SA 3.0 igo', caption: 'a view of the gate.' },
    galleryImages: [{ credit: 'A. &amp; B. Smith', license: 'CC BY 4.0', caption: 'The gate.' }],
    sources: [{ sourceName: 'Publisher  — Title', url: 'https://example.org/a' }],
  };
  const fields = checkRecord(record).map((p) => p.field);
  for (const field of ['name', 'description', 'period', 'estimated_year', 'cover credit', 'cover licence', 'cover caption', 'gallery credit', 'gallery caption', 'source']) {
    assert.ok(fields.includes(field), field);
  }
  for (const problem of checkRecord(record)) problem.fix?.();
  assert.equal(record.description, 'Built c. 100 AD with a "tower"');
  assert.equal(record.estimated_year, 'c. 100 BC');
  assert.equal(record.galleryImages[0].credit, 'A. & B. Smith');
  assert.equal(record.galleryImages[0].caption, 'The gate');
  assert.deepEqual(sourceNameConflicts([
    { sources: [{ url: 'https://example.org/a', sourceName: 'A — One' }] },
    { sources: [{ url: 'https://example.org/a', sourceName: 'A' }] },
  ]), { 'https://example.org/a': ['A — One', 'A'] });
});

test('periods group into eras: one filter option per era, in historical order', () => {
  const labels = ERAS.map((era) => era.label);
  assert.equal(new Set(labels).size, labels.length);
  assert.deepEqual(erasOf('Abbasid; Ottoman'), ['Abbasid', 'Ottoman']);
  assert.deepEqual(erasOf('Uruk to Ottoman'), ['Uruk', 'Ottoman']);
  assert.deepEqual(erasOf('Epipalaeolithic–early Neolithic'), ['Epipalaeolithic', 'Neolithic']);
  assert.deepEqual(erasOf('Late Bronze Age to Islamic'), ['Bronze Age', 'Islamic era']);
  assert.deepEqual(erasOf(''), []);

  const options = F.getFacets(sites, filters({})).periods;
  assert.ok(options.length < 50, `${options.length} period options`);
  const eraIds = options.map((o) => o.id).filter((id) => labels.includes(id));
  assert.deepEqual(eraIds, labels.filter((label) => eraIds.includes(label)), 'eras in historical order');
  assert.equal(options.at(-1).id, '__unknown__');
});

test('an era finds every card whose period names it, and old period links still work', () => {
  const abbasid = F.applyFilters(sites, filters({ periods: ['Abbasid'] }));
  assert.ok(abbasid.some((site) => site.period === 'Abbasid; Ottoman'));
  assert.ok(abbasid.some((site) => site.period === 'Abbasid (founded)'));
  assert.ok(abbasid.every((site) => erasOf(site.period).includes('Abbasid')));
  const exact = F.applyFilters(sites, filters({ periods: ['Abbasid (founded)'] }));
  assert.ok(exact.length > 0 && exact.every((site) => site.period === 'Abbasid (founded)'));
});

test('every word printed on a card has a German and an Arabic translation', async () => {
  const i18n = await server.ssrLoadModule('/src/i18n/index.js');
  const missing = [];
  try {
    for (const language of ['de', 'ar']) {
      i18n.setCurrentLanguage(language);
      const catalog = i18n.CATALOGS[language];
      for (const site of sites) {
        for (const [field, value] of [['country', site.country], ['type', site.cardType.shortLabel], ['category', site.siteType], ['period', site.period]]) {
          // German keeps some words unchanged (Museum, Ur III), so the catalog entry is what counts.
          if (value && !Object.hasOwn(catalog, value) && i18n.t(value) === value) missing.push(`${language} ${field}: ${value}`);
        }
      }
      for (const label of ['View card', 'Period not recorded', 'No verified photograph', 'Image unavailable']) {
        if (!Object.hasOwn(catalog, label) && i18n.t(label) === label) missing.push(`${language}: ${label}`);
      }
    }
  } finally {
    i18n.setCurrentLanguage('en');
  }
  assert.deepEqual([...new Set(missing)], []);
});

test('card dates use one style and read correctly in German and Arabic', () => {
  assert.equal(formatYearLabel(-63000), 'c. 63000 BC');
  assert.equal(formatYearLabel(1744), '1744');
  assert.equal(parseYear('7th millennium BC'), -6500);
  assert.equal(parseYear('early 2nd millennium BC'), -1850);
  assert.equal(parseYear('mid-3rd millennium BC'), -2500);
  for (const record of records) {
    const label = formatYearLabel(record.estimated_year);
    if (!label) continue;
    assert.doesNotMatch(label, /\b(?:BCE|CE)\b/, record.id);
    assert.ok(translateDate(label, 'de'), `${record.id}: "${label}" has no German form`);
    assert.ok(translateDate(label, 'ar'), `${record.id}: "${label}" has no Arabic form`);
  }
  assert.equal(translateDate('3rd–2nd century BC', 'de'), '3.–2. Jh. v. Chr.');
  assert.equal(translateDate('early 19th century', 'ar'), 'أوائل القرن 19 م');
  assert.equal(translateDate('c. 2600 BC', 'ar'), 'نحو 2600 ق.م');
  assert.equal(translateDate('Late Ottoman', 'de'), null);
});
