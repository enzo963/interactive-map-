/**
 * Historical eras for the "Period or civilization" filter, in chronological order.
 *
 * A card keeps its own period text ("Abbasid foundation; later rebuildings", "Uruk to Ottoman"): it is
 * precise and stays on the card. The filter groups those texts into the eras below, so a growing
 * archive does not turn every new wording into a filter option of its own. A text joins every era it
 * names: "Abbasid; Ottoman" is under both. A range names only its ends ("Uruk to Ottoman": Uruk and
 * Ottoman), because the cards do not say which periods in between are attested.
 *
 * `npm run check:consistency` fails when a period text matches no era: add the era here, or reword
 * the record.
 */
export const ERAS = [
  { label: 'Palaeolithic', match: /(?<!epi)palaeolithic/ },
  { label: 'Epipalaeolithic', match: /epipalaeolithic|mesolithic/ },
  { label: 'Neolithic', match: /neolithic|samarra (?:culture|to)/ },
  { label: 'Halaf', match: /\bhalaf\b/ },
  { label: 'Ubaid', match: /\bubaid\b/ },
  { label: 'Chalcolithic', match: /chalcolithic/ },
  { label: 'Uruk', match: /\buruk\b|jemdet nasr/ },
  { label: 'Bronze Age', match: /bronze age|ninevite 5|\b(?:2nd|3rd) millennium bc\b/ },
  { label: 'Early Dynastic', match: /early dynastic/ },
  { label: 'Akkadian', match: /akkadian/ },
  { label: 'Ur III', match: /\bur iii\b/ },
  { label: 'Old Babylonian', match: /old babylonian|isin-larsa|\blarsa\b/ },
  { label: 'Kassite', match: /kassite/ },
  { label: 'Mitanni', match: /mitanni/ },
  { label: 'Assyrian', match: /assyrian/ },
  { label: 'Urartian', match: /urartian/ },
  { label: 'Iron Age', match: /iron age/ },
  { label: 'Neo-Babylonian', match: /neo-babylonian/ },
  { label: 'Achaemenid', match: /achaemenid/ },
  { label: 'Hellenistic', match: /hellenistic|seleucid/ },
  { label: 'Parthian', match: /parthian/ },
  { label: 'Roman', match: /\broman\b/ },
  { label: 'Sasanian', match: /sasanian/ },
  { label: 'Late Antique', match: /late antique/ },
  { label: 'Early Islamic', match: /early islamic/ },
  { label: 'Abbasid', match: /abbasid/ },
  { label: 'Buyid', match: /buyid/ },
  { label: 'Uqaylid', match: /uqaylid/ },
  { label: 'Seljuk', match: /seljuk/ },
  { label: 'Atabeg (Zengid)', match: /atabeg|zengid/ },
  { label: 'Ilkhanid', match: /ilkhanid/ },
  { label: 'Jalayirid', match: /jalayirid/ },
  { label: 'Timurid', match: /timurid/ },
  { label: 'Medieval', match: /medieval/ },
  { label: 'Islamic era', match: /(?<!early |pre-)\bislamic\b/ },
  { label: 'Kurdish emirates', match: /emirate/ },
  { label: 'Ottoman', match: /ottoman/ },
  { label: 'Qajar', match: /qajar/ },
  { label: 'Royal era (1921–1958)', match: /royal era|british/ },
  { label: '19th–20th century', match: /\b(?:19th|20th) century\b|\bmodern\b|second world war|\b(?:18|19|20)\d\d\b/ },
];

const lower = (value) => String(value ?? '').toLowerCase();

/** Era labels a period text belongs to, in chronological order (empty when none matches). */
export function erasOf(period) {
  const text = lower(period);
  return text.trim() ? ERAS.filter((era) => era.match.test(text)).map((era) => era.label) : [];
}

/** Chronological position of an era label, for sorting filter options. */
export const eraOrder = (label) => ERAS.findIndex((era) => era.label === label);
