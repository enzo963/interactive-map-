import catalog from '../data/digital-documentation.json';
import { getModelEmbed } from './media';

/**
 * 3D documentation for Site Details, from src/data/digital-documentation.json (see src/data/README.md).
 * Every resource is classified: `measured` (captured from the place itself) or `modeled` (built by
 * hand, including reconstructions). Resources are returned in the shape ModelViewer renders, measured
 * documentation first. Like videos, they enrich a card and never decide whether it is published.
 */
const RELATION_ORDER = { site: 0, part: 1, context: 2 };
const DOCUMENTATION_ORDER = { measured: 0, modeled: 1 };
export const MAX_DOCUMENTATION_PER_SITE = 8;

function normalize(resource, link, data) {
  const creator = data.creators?.[resource.creator];
  if (!creator || !data.creatorTypes?.includes(creator.type)) return null;
  if (!(resource.documentation in DOCUMENTATION_ORDER) || !data.methods?.[resource.method]) return null;
  if (!['stated', 'inferred'].includes(resource.methodEvidence)) return null;
  if (resource.provider !== 'sketchfab' || !/^[a-f0-9]{32}$/.test(resource.modelId ?? '')) return null;
  const url = `https://sketchfab.com/3d-models/${resource.modelId}`;
  if (getModelEmbed(url)?.type !== 'iframe') return null;
  return {
    url,
    title: String(resource.title ?? '').trim(),
    siteId: link.siteId,
    verified: true,
    kind: 'iframe',
    credit: creator.name,
    creatorType: creator.type,
    creatorUrl: creator.profileUrl ?? '',
    rightsHolder: resource.rightsHolder ?? '',
    license: resource.license ?? '',
    licenseUrl: resource.licenseUrl ?? '',
    year: /^\d{4}/.test(resource.published ?? '') ? resource.published.slice(0, 4) : '',
    documentation: resource.documentation,
    method: resource.method,
    methodLabel: data.methods[resource.method],
    methodEvidence: resource.methodEvidence,
    methodNote: resource.methodNote ?? '',
    depicts: resource.depicts ?? '',
    relation: link.relation,
    note: link.note ?? '',
  };
}

/** Creator type of the project's own team: their resources are first-hand documentation (Our Work). */
export const TEAM_CREATOR_TYPE = 'heritage-bridge';

/** Groups for the team's models on the Our Work page, in display order. */
export const TEAM_PLACES = [
  ['mosul-old-city', 'Old City of Mosul'],
  ['hosh-al-baya', 'Churches of the Hosh al-Bay’a, Mosul'],
  ['uruk', 'Uruk (Warka)'],
  ['babylon', 'Babylon'],
  ['chibayish', 'Al-Chibayish Marshes'],
  ['museum-objects', 'Objects in Iraqi museums'],
  ['brandenburg', 'Workshop in Brandenburg an der Havel, Germany'],
  ['studies', 'Studies and experiments'],
];

const isTeamResource = (resource, data) => data.creators?.[resource.creator]?.type === TEAM_CREATOR_TYPE;

const thumbnailOf = (resource) => {
  const thumb = resource.thumbnail;
  if (!thumb || typeof thumb.url !== 'string' || !/^https:\/\/media\.sketchfab\.com\//.test(thumb.url)) return null;
  return { url: thumb.url, width: Number(thumb.width) || 720, height: Number(thumb.height) || 405 };
};

/**
 * Every 3D model the project's own team published, whether or not it is linked to a card.
 * Each keeps the shape ModelViewer renders plus `place`, `thumbnail` and `siteIds`.
 */
export function teamDocumentation(data = catalog) {
  const found = [];
  for (const resource of Array.isArray(data?.resources) ? data.resources : []) {
    if (!isTeamResource(resource, data)) continue;
    const links = (resource.sites ?? []).filter((item) => item?.siteId && item.relation in RELATION_ORDER);
    const normalized = normalize(resource, links[0] ?? { siteId: '', relation: 'site' }, data);
    if (!normalized?.title || found.some((item) => item.url === normalized.url)) continue;
    found.push({
      ...normalized,
      place: TEAM_PLACES.some(([key]) => key === resource.place) ? resource.place : 'studies',
      thumbnail: thumbnailOf(resource),
      siteIds: [...new Set(links.map((item) => item.siteId))],
    });
  }
  return found;
}

/** IDs of the cards that the team's own models document. */
export function teamDocumentedSiteIds(data = catalog) {
  return new Set(teamDocumentation(data).flatMap((resource) => resource.siteIds));
}

/**
 * Cards that are the team's own records: each of the team's models names its card with relation "site".
 * Links of relation "part" or "context" only enrich an archive card; they do not make it a team card.
 */
export function teamCardSiteIds(data = catalog) {
  const creatorTypes = data?.creators ?? {};
  return new Set((Array.isArray(data?.resources) ? data.resources : [])
    .filter((resource) => creatorTypes[resource.creator]?.type === TEAM_CREATOR_TYPE)
    .flatMap((resource) => (resource.sites ?? []).filter((link) => link?.relation === 'site').map((link) => link.siteId)));
}

/** The classified 3D documentation of one card: measured first, then the site's own before its parts. */
export function documentationForSite(siteId, data = catalog) {
  const found = [];
  for (const resource of Array.isArray(data?.resources) ? data.resources : []) {
    const link = (resource.sites ?? []).find((item) => item?.siteId === siteId && item.relation in RELATION_ORDER);
    const normalized = link && normalize(resource, link, data);
    if (normalized?.title && !found.some((item) => item.url === normalized.url)) found.push(normalized);
  }
  return found
    .map((resource, index) => ({ resource, index }))
    .sort((a, b) => DOCUMENTATION_ORDER[a.resource.documentation] - DOCUMENTATION_ORDER[b.resource.documentation]
      || RELATION_ORDER[a.resource.relation] - RELATION_ORDER[b.resource.relation] || a.index - b.index)
    .slice(0, MAX_DOCUMENTATION_PER_SITE)
    .map(({ resource }) => resource);
}
