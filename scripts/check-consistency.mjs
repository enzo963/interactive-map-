/**
 * House style of the archive (src/data/sites.json), so cards gathered at scale still read as one set.
 * Governorates and categories are checked by `npm run check:values`; this covers the rest:
 *   names         no stray spaces, no lowercase start ("Al-Hafayir", not "al-Hafayir"), no straight
 *                 apostrophes (‘ for ʿayn, ’ for hamza and possessives), no closing punctuation
 *   descriptions  no stray spaces, end with a full stop, BC/AD (not BCE/CE), curly quotes
 *   periods       every period names at least one era of the filter (src/data/periods.js), no "?"
 *   dates         estimated_year is a year or one of the date shapes in src/i18n/dates.js, written with BC
 *   images        credits without wiki markup, HTML entities or "Photo by"; known licence names;
 *                 captions start with a capital and carry no closing full stop
 *   sources       one link has one name everywhere, without stray spaces
 *
 *   npm run check:consistency               report; exit 1 if anything breaks the style
 *   npm run check:consistency -- --write    fix what is mechanical (spaces, BCE/CE, full stops, entities)
 * Everything else is reported for a person to correct, never guessed.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { erasOf } from '../src/data/periods.js';
import { translateDate } from '../src/i18n/dates.js';

export const LICENCES = new Set([
  'CC0', 'Public domain', 'CC BY 2.0', 'CC BY 2.5', 'CC BY 3.0', 'CC BY 4.0', 'CC BY-SA 2.0', 'CC BY-SA 2.5',
  'CC BY-SA 3.0', 'CC BY-SA 3.0 IGO', 'CC BY-SA 4.0', 'Licence Ouverte 2.0', 'Copyrighted free use', 'Attribution',
]);

const tidy = (value) => value.replace(/\s+/g, ' ').trim();
const untidy = (value) => typeof value === 'string' && value !== tidy(value);

/** Problems of one record: [{ field, message, fix? }] where fix() applies a mechanical correction. */
export function checkRecord(record) {
  const problems = [];
  const report = (field, message, fix) => problems.push({ field, message, fix });

  const name = record.name ?? '';
  if (untidy(name)) report('name', 'stray spaces', () => { record.name = tidy(record.name); });
  if (/^[a-z]/.test(name)) report('name', `starts in lowercase: "${name}"`);
  if (name.includes("'")) report('name', `straight apostrophe (use ‘ for ʿayn, ’ for hamza or a possessive): "${name}"`);
  if (/[.,;:]$/.test(name)) report('name', `ends with punctuation: "${name}"`);

  const description = record.description ?? '';
  if (untidy(description)) report('description', 'stray spaces', () => { record.description = tidy(record.description); });
  if (description && !/[.!?)”]$/.test(description.trim())) report('description', 'does not end with a full stop');
  if (/\b(?:BCE|CE)\b/.test(description)) {
    report('description', 'uses BCE/CE; the archive writes BC/AD', () => {
      record.description = record.description.replace(/\bBCE\b/g, 'BC').replace(/\bCE\b/g, 'AD');
    });
  }
  if (description.includes('"')) report('description', 'straight double quotes (use “ ”)');

  const period = record.period ?? '';
  if (period.trim() && erasOf(period).length === 0) report('period', `names no era of the period filter: "${period}"`);
  if (period.includes('?')) report('period', `uncertainty written as "?": "${period}"`);

  const year = record.estimated_year;
  if (typeof year === 'string' && year.trim()) {
    if (/\b(?:BCE|CE)\b/.test(year)) {
      report('estimated_year', `uses BCE/CE: "${year}"`, () => {
        record.estimated_year = record.estimated_year.replace(/\bBCE\b/, 'BC').replace(/\s*\bCE\b/, '');
      });
    } else if (translateDate(year, 'de') === null) report('estimated_year', `not one of the archive's date shapes: "${year}"`);
  }

  const images = [record.coverImage, ...(Array.isArray(record.galleryImages) ? record.galleryImages : [])].filter(Boolean);
  for (const image of images) {
    const where = image === record.coverImage ? 'cover' : 'gallery';
    const credit = image.credit ?? '';
    if (/User:|\[\[|\]\]|\{\{|\}\}|<[a-z/]/i.test(credit)) report(`${where} credit`, `wiki or HTML markup: "${credit}"`);
    if (/&(?:amp|quot|#\d+);/.test(credit)) {
      report(`${where} credit`, `HTML entity: "${credit}"`, () => {
        image.credit = image.credit.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n));
      });
    }
    if (/^photo(?:graph)? by\s/i.test(credit)) report(`${where} credit`, `"Photo by" belongs to the label, not the name: "${credit}"`);
    if (/[a-z]{3,}\.$/.test(credit)) report(`${where} credit`, `ends with a full stop: "${credit}"`, () => { image.credit = image.credit.slice(0, -1); });
    if (untidy(credit)) report(`${where} credit`, 'stray spaces', () => { image.credit = tidy(image.credit); });
    if (image.license && !LICENCES.has(image.license)) report(`${where} licence`, `unknown licence name: "${image.license}"`);
    const caption = image.caption ?? '';
    if (/^[a-z]/.test(caption)) report(`${where} caption`, `starts in lowercase: "${caption}"`);
    if (caption.endsWith('.') && !caption.slice(0, -1).includes('. ')) {
      report(`${where} caption`, 'closing full stop', () => { image.caption = image.caption.slice(0, -1); });
    }
  }

  for (const source of Array.isArray(record.sources) ? record.sources : []) {
    if (untidy(source.sourceName)) report('source', `stray spaces: "${source.sourceName}"`, () => { source.sourceName = tidy(source.sourceName); });
  }
  return problems;
}

/** Links cited under more than one name: { url: [names] }. */
export function sourceNameConflicts(records) {
  const names = new Map();
  for (const record of records) {
    for (const source of Array.isArray(record.sources) ? record.sources : []) {
      if (!names.has(source.url)) names.set(source.url, new Set());
      names.get(source.url).add(source.sourceName);
    }
  }
  return Object.fromEntries([...names].filter(([, set]) => set.size > 1).map(([url, set]) => [url, [...set]]));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = new URL('../src/data/sites.json', import.meta.url);
  const records = JSON.parse(readFileSync(file, 'utf8'));
  const write = process.argv.includes('--write');
  let fixed = 0;
  let open = 0;
  for (const record of records) {
    for (const problem of checkRecord(record)) {
      if (write && problem.fix) {
        problem.fix();
        fixed += 1;
        console.log(`fixed  ${record.id}  ${problem.field}: ${problem.message}`);
      } else {
        open += 1;
        console.log(`${problem.fix ? 'fixable' : 'review '}  ${record.id}  ${problem.field}: ${problem.message}`);
      }
    }
  }
  const conflicts = sourceNameConflicts(records);
  for (const [url, names] of Object.entries(conflicts)) {
    open += 1;
    console.log(`review   source cited under ${names.length} names: ${url}\n           ${names.join('\n           ')}`);
  }
  if (write && fixed) writeFileSync(file, `${JSON.stringify(records, null, 2)}\n`);
  console.log(`${records.length} records: ${open} problem(s) open${write ? `, ${fixed} fixed` : ''}.`);
  if (open) process.exitCode = 1;
}
