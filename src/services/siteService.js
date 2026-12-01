import rawSites from '../data/sites.json';
import { normalizeSites } from '../utils/siteAdapter';
import { isVisibleCard } from '../utils/cardReadiness';
import { videosForSite } from '../utils/siteVideos';
import { documentationForSite, teamCardSiteIds, teamDocumentation, teamDocumentedSiteIds } from '../utils/digitalDocumentation';

/**
 * Data access layer. Today: local JSON, synchronous.
 * Later: swap the body for fetch()/API calls and make these async —
 * components only depend on the normalized shape.
 */
let cache = null;

/**
 * Visible cards only: records that meet the minimum card contract and have a
 * published status (src/utils/cardReadiness.js). Normalizing every record first
 * keeps provisional archive numbers stable when a record is hidden.
 */
export function getAllSites() {
  if (!cache) {
    const teamSites = teamDocumentedSiteIds();
    const team = teamDocumentation();
    const teamFor = (siteId) => team.filter((resource) => resource.siteIds.includes(siteId));
    cache = normalizeSites(rawSites)
      .filter((_, index) => isVisibleCard(rawSites[index]))
      // Videos and 3D documentation are attached after the card contract is applied: they enrich a
      // published card and never decide whether it is published.
      .map((site) => {
        const videos = videosForSite(site.id);
        const documentation = documentationForSite(site.id);
        let enriched = videos.length ? { ...site, videos, hasVideo: true } : { ...site, videos };
        // A card documented by the team's own models belongs to Our Documentation.
        if (teamSites.has(site.id)) {
          const models = teamFor(site.id);
          enriched = { ...enriched, hasOurWork: true, teamModelCount: models.length,
            ourWorkTypes: [...new Set([...enriched.ourWorkTypes, ...models.map((resource) => resource.methodLabel)])] };
        }
        if (!documentation.length) return enriched;
        const seen = new Set(site.modelResources.map((resource) => resource.url));
        return {
          ...enriched,
          modelResources: [...site.modelResources, ...documentation.filter((resource) => !seen.has(resource.url))],
          hasModel: true,
          has3D: true,
        };
      });
  }
  return cache;
}

/**
 * Team sites: the records shown in the Current Project display mode (src/display/DisplayModeProvider.jsx).
 * They are the cards of the team's own 3D models: a model by a creator of type `heritage-bridge` in
 * digital-documentation.json names its card with relation "site" (teamCardSiteIds).
 * A filtered view of the getAllSites() array: no record is copied, edited or dropped from the archive. The view
 * is kept while that array holds the same records, so consumers get a stable reference across renders.
 */
export function isTeamSite(site, teamCards = teamCardSiteIds()) {
  return teamCards.has(site.id);
}

let team = { source: null, sites: [] };
export function getTeamSites() {
  const all = getAllSites();
  const fresh = team.source && team.source.length === all.length && all.every((site, index) => site === team.source[index]);
  if (!fresh) {
    const teamCards = teamCardSiteIds();
    team = { source: [...all], sites: all.filter((site) => isTeamSite(site, teamCards)) };
  }
  return team.sites;
}

/** The collection a display mode shows: 'current' (team sites) or 'future' (every visible card). */
export function getSitesForMode(mode) {
  return mode === 'future' ? getAllSites() : getTeamSites();
}

export function getSiteBySlug(slug) {
  return getAllSites().find((s) => s.slug === slug) ?? null;
}
