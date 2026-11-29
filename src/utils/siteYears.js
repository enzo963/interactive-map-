/**
 * Year parsing helpers.
 *
 * `estimated_year` may arrive as a number (negative = BCE) or as a string such
 * as "c. 100 BCE", "-100", "12th century". We only parse what is written; we
 * never fill in a date that is not there. Returns a signed calendar year.
 */
const CURRENT_YEAR = new Date().getFullYear();

export function parseYear(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;

  const text = String(value).trim().toLowerCase();
  const isBce = /(\bbce\b|\bbc\b|b\.c\.)/.test(text);

  // "7th millennium BC", "early 2nd millennium BC", "mid-3rd millennium BC": a point inside that millennium.
  const millennium = text.match(/(?:(early|mid|late)[\s-]+)?(\d{1,2})(?:st|nd|rd|th)\s+millennium/);
  if (millennium) {
    const n = Number(millennium[2]);
    const share = { early: 0.15, mid: 0.5, late: 0.85 }[millennium[1]] ?? 0.5;
    return isBce ? -Math.round(n * 1000 - share * 1000) : Math.round((n - 1) * 1000 + share * 1000);
  }

  const century = text.match(/(\d{1,2})(?:st|nd|rd|th)\s+century/);
  if (century) {
    const midpoint = Number(century[1]) * 100 - 50;
    return isBce ? -midpoint : midpoint;
  }

  const digits = text.match(/-?\d{1,5}/);
  if (!digits) return null;
  const year = Number(digits[0]);
  return isBce ? -Math.abs(year) : year;
}

/** Approximate age in years, or null when no date is recorded. */
export function getSiteAgeYears(rawSite) {
  const year = parseYear(rawSite?.estimated_year);
  return year === null ? null : CURRENT_YEAR - year;
}

/**
 * Label shown on the card, in the archive's one date style: "BC" for years before the era, a bare
 * year after it ("1744", "c. 1200", "16th century", "c. 2600 BC"). Authored strings are kept as
 * written; `npm run check:consistency` keeps them in this style. A numeric year is exact when
 * positive; a negative one is always approximate.
 */
export function formatYearLabel(value) {
  if (value === null || value === undefined || value === '') return '';
  if (typeof value === 'string') return value.trim();
  if (!Number.isFinite(value)) return '';
  return value < 0 ? `c. ${Math.abs(value)} BC` : String(value);
}
