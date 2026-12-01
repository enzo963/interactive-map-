// Browsing groups derived from existing site types. A site can belong to several groups.
export const HERITAGE_CATEGORIES = [
  {
    id: 'archaeological',
    label: 'Archaeological',
    description: 'Ancient settlements, excavations and caves',
    pattern: /archaeolog|cave|settlement|ruins|neolithic/i,
  },
  {
    id: 'religious',
    label: 'Religious',
    description: 'Mosques, churches, shrines and sacred places',
    pattern: /mosque|minaret|church|temple|shrine|monastery|religious|cathedral|chapel|synagogue|mausoleum|cemetery/i,
  },
  {
    id: 'architectural',
    label: 'Architectural',
    description: 'Buildings, bridges and monumental design',
    pattern: /palace|citadel|fort|castle|gate|bridge|school|building|house|bath|caravanserai|tower|monument|complex|mosque|minaret|church|architectural element/i,
  },
  {
    id: 'cultural',
    label: 'Cultural',
    description: 'Museums, markets and places of learning',
    pattern: /museum|market|bazaar|school|urban|historic city|artefact|landscape|digital study/i,
  },
  {
    id: 'historical',
    label: 'Historical',
    description: 'Historic towns, fortifications and landmarks',
    pattern: /historic|palace|citadel|fort|castle|monument|relief|stele/i,
  },
];
export function getHeritageCategories(site) {
  const type = site.siteType ?? site.category ?? '';
  return HERITAGE_CATEGORIES.filter((category) => category.pattern.test(type)).map((category) => category.id);
}
