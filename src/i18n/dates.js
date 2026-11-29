/**
 * Card dates in the interface language. The archive writes dates in one English style
 * (src/utils/siteYears.js): "1744", "c. 1200", "c. 2600 BC", "c. 600–330 BC", "16th century",
 * "early 19th century", "3rd–2nd century BC", "7th millennium BC", "mid-3rd millennium BC".
 * Each shape is rebuilt from its parts, so every card date reads the same way in German and Arabic.
 * A label that fits none of them is returned unchanged.
 */
const STYLES = {
  de: {
    year: (n) => n,
    about: (n, bc) => `ca. ${n}${bc ? ' v. Chr.' : ''}`,
    century: (from, to, bc, part) => `${part ? `${{ early: 'frühes', mid: 'Mitte des', late: 'spätes' }[part]} ` : ''}${from}.${to ? `–${to}.` : ''} Jh.${bc ? ' v. Chr.' : ''}`,
    millennium: (n, bc, part) => `${part ? `${{ early: 'frühes', mid: 'Mitte des', late: 'spätes' }[part]} ` : ''}${n}. Jt.${bc ? ' v. Chr.' : ''}`,
  },
  ar: {
    year: (n) => `${n} م`,
    about: (n, bc) => `نحو ${n} ${bc ? 'ق.م' : 'م'}`,
    century: (from, to, bc, part) => `${part ? `${{ early: 'أوائل', mid: 'منتصف', late: 'أواخر' }[part]} ` : ''}${to ? `القرنان ${from}–${to}` : `القرن ${from}`} ${bc ? 'ق.م' : 'م'}`,
    millennium: (n, bc, part) => `${part ? `${{ early: 'أوائل', mid: 'منتصف', late: 'أواخر' }[part]} ` : ''}الألف ${n} ${bc ? 'ق.م' : 'م'}`,
  },
};

const ORDINAL = '(\\d{1,2})(?:st|nd|rd|th)';
const PART = '(?:(early|mid|late)[\\s-]+)?';
const BC = '(\\s+(?:BC|BCE))?';
const SHAPES = [
  [new RegExp(`^(\\d{3,4})$`), (s, m) => s.year(m[1])],
  [new RegExp(`^c\\.\\s+(\\d+(?:[–-]\\d+)?)${BC}(?:\\s+(?:CE|AD))?$`), (s, m) => s.about(m[1].replace('-', '–'), Boolean(m[2]))],
  [new RegExp(`^${PART}${ORDINAL}(?:[–-]${ORDINAL})?\\s+century${BC}$`), (s, m) => s.century(m[2], m[3], Boolean(m[4]), m[1])],
  [new RegExp(`^${PART}${ORDINAL}\\s+millennium${BC}$`), (s, m) => s.millennium(m[2], Boolean(m[3]), m[1])],
];

/** The date in `language`, or null when the label is not one of the archive's date shapes. */
export function translateDate(label, language) {
  const style = STYLES[language];
  if (!style || typeof label !== 'string') return null;
  const text = label.trim();
  for (const [pattern, build] of SHAPES) {
    const match = pattern.exec(text);
    if (match) return build(style, match);
  }
  return null;
}
