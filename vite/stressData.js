import { readFileSync } from 'node:fs';

/**
 * Stress mode (npm run dev:stress, or HB_STRESS=<n> npm run build): serves src/data/sites.json
 * repeated n times so card pages can be measured at a much larger archive size. Each copy gets its
 * own id, slug and name, and keeps the original's images, so it exercises the real image pipeline.
 * Nothing is written to disk; without HB_STRESS this plugin does nothing.
 */
// Image approvals name the card they belong to (siteId); a copy must carry its own id there too,
// or its photographs would be withheld and the copy hidden.
function reassign(value, from, to) {
  if (Array.isArray(value)) return value.map((item) => reassign(item, from, to));
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, key === 'siteId' && item === from ? to : reassign(item, from, to)]));
}

export function multiplySites(records, factor) {
  const out = [...records];
  for (let copy = 2; copy <= factor; copy += 1) {
    for (const record of records) {
      const id = `${record.id}-x${copy}`;
      out.push({
        ...reassign(record, record.id, id),
        id,
        ...(record.slug && { slug: `${record.slug}-x${copy}` }),
        name: `${record.name} (${copy})`,
      });
    }
  }
  return out;
}

export default function stressData() {
  const factor = Number.parseInt(process.env.HB_STRESS ?? '', 10);
  if (!Number.isInteger(factor) || factor < 2) return { name: 'heritage-stress-data' };
  return {
    name: 'heritage-stress-data',
    enforce: 'pre',
    load(id) {
      if (!id.replaceAll('\\', '/').endsWith('/src/data/sites.json')) return null;
      const records = JSON.parse(readFileSync(id, 'utf8'));
      this.warn?.(`stress mode: ${records.length} records × ${factor}`);
      return JSON.stringify(multiplySites(records, factor));
    },
  };
}
