import { lazy, Suspense, useContext, useEffect, useMemo, useRef, useState } from 'react';
import useHeaderHeight from '../../hooks/useHeaderHeight';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion';
import { useDisplayMode } from '../../display/DisplayModeContext';
import CardBack from '../cards/CardBack';
import FlipCard from '../cards/FlipCard';
import HeritageCard from '../cards/HeritageCard';
import SmartLink from '../common/SmartLink';
import StatePanel from '../common/StatePanel';
import ArchiveStats from './ArchiveStats';
import { HomeSearchContext } from './HomeSearchContext';
import { getGovernorateKey } from '../../data/governorates';
import { applyFilters } from '../../utils/filterSites';
import { cardsLabel } from '../../utils/archiveStats';
import { groupByGovernorate } from '../../utils/groupDecks';
import '../../styles/home.css'; // archive numbers (hb-stats) and shared hero action styles
import { pickRandom } from '../../utils/random';
import { hasVerifiedPosition } from '../../utils/mapPosition';
import '../../styles/map-first.css';
import '../../styles/home-landing.css';
import { t, tn } from '../../i18n';

const MapCanvas = lazy(() => import('../map/MapCanvas'));

// The footer is hidden on the single-screen home page; these keep its project pages one click away.
const MORE_LINKS = [
  { label: 'About us', href: '/about' },
  { label: 'Methodology & Sources', href: '/methodology' },
  { label: 'Contact & Contribution', href: '/contact' },
];


/**
 * The landing page's first screen: the archive map fills the window and a control panel on the right
 * searches the pins, moves to a governorate, shows the selected card and leads into the archive.
 * The panel is the keyboard and screen-reader route to everything the map shows.
 */
export default function HomeMap({ sites, stats }) {
  useHeaderHeight();
  const query = useContext(HomeSearchContext);
  const [focusKey, setFocusKey] = useState(null);
  const [selected, setSelected] = useState(null);
  const [draws, setDraws] = useState([]);
  const [previousQuery, setPreviousQuery] = useState(query);
  if (previousQuery !== query) {
    setPreviousQuery(query);
    setSelected(null);
    setDraws([]);
  }
  // A display-mode switch changes the collection: keep the chosen governorate and card only if they are
  // still part of it.
  const { mode } = useDisplayMode();
  const [previousSites, setPreviousSites] = useState(sites);
  if (previousSites !== sites) {
    setPreviousSites(sites);
    if (selected && !sites.includes(selected)) setSelected(null);
    if (focusKey && !sites.some((site) => getGovernorateKey(site.governorate) === focusKey)) setFocusKey(null);
    setDraws([]);
  }
  const reducedMotion = usePrefersReducedMotion();
  const mapPane = useRef(null);
  const firstMode = useRef(mode);
  useEffect(() => {
    if (firstMode.current === mode) return;
    firstMode.current = mode;
    if (reducedMotion) return;
    mapPane.current?.animate?.([{ opacity: 0.45 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
  }, [mode, reducedMotion]);
  const selectedHeading = useRef(null);
  const previewHeading = useRef(null);

  const matches = useMemo(() => (query.trim() ? applyFilters(sites, { q: query }) : sites), [sites, query]);
  const regions = useMemo(() => groupByGovernorate(sites), [sites]);
  const matchingIn = useMemo(() => {
    const counts = new Map();
    for (const site of matches) counts.set(getGovernorateKey(site.governorate), (counts.get(getGovernorateKey(site.governorate)) ?? 0) + 1);
    return counts;
  }, [matches]);
  const visible = useMemo(
    () => focusKey ? matches.filter((site) => getGovernorateKey(site.governorate) === focusKey) : matches,
    [focusKey, matches],
  );
  const drawn = draws.at(-1);
  // Drawing lifts the top card off the pile, tips it while it turns over, and lays it back down.
  const stackRef = useRef(null);
  const drawCount = useRef(0);
  useEffect(() => {
    const grew = draws.length > drawCount.current;
    drawCount.current = draws.length;
    if (!grew || reducedMotion) return;
    const resting = 'drop-shadow(0 1px 0 rgba(32, 35, 26, 0.2))';
    stackRef.current?.querySelector('.hb-flip')?.animate([
      { transform: 'translateY(0) rotate(0deg) scale(1)', filter: resting },
      { offset: 0.38, transform: 'translateY(-11%) rotate(-3deg) scale(1.05)', filter: 'drop-shadow(0 18px 12px rgba(32, 35, 26, 0.35))' },
      { transform: 'translateY(0) rotate(0deg) scale(1)', filter: resting },
    ], { duration: 700, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' });
  }, [draws, reducedMotion]);
  const plotted = visible.filter(hasVerifiedPosition).length;
  const region = regions.find((item) => item.id === focusKey);

  useEffect(() => { if (selected) selectedHeading.current?.focus(); }, [selected]);

  const focusRegion = (key) => {
    setFocusKey(key);
    setSelected(null);
    setDraws([]);
  };
  const select = (site) => {
    setSelected(site);
    setFocusKey(getGovernorateKey(site.governorate));
    setDraws([]);
  };
  const draw = () => {
    const site = pickRandom(visible, drawn?.id);
    if (site) setDraws([...draws, site]);
  };
  const reveal = () => {
    previewHeading.current?.focus();
    draw();
  };
  const previous = () => {
    if (draws.length === 1) previewHeading.current?.focus();
    setDraws(draws.slice(0, -1));
  };
  return (
    <section className="hb-mapfirst hb-mapfirst--home" aria-labelledby="hero-title">
      <div className="hb-mapfirst__map" ref={mapPane}>
        <Suspense fallback={<div className="hb-mapfirst__map-loading" role="status">{t('Loading page')}</div>}>
          <MapCanvas
            allSites={sites}
            visibleSites={visible}
            selectedSite={selected}
            focusKey={focusKey}
            onSelect={select}
            onSelectRegion={focusRegion}
            size="fill"
            caption={t('{n} of {total} cards shown as pins, at the site itself or where our team recorded it; the others have no reliable position yet. Select a pin to see its card.', { n: plotted, total: visible.length })}
          />
        </Suspense>
      </div>

      <aside className="hb-mapfirst__panel" aria-label={t('Map controls')}>
        <header className="hb-mapfirst__intro">
          <p className="hb-mapfirst__eyebrow" data-mode={mode}>
            <span className="hb-mapfirst__dot" aria-hidden="true" />
            {t(mode === 'future' ? 'Future Vision' : 'Current Project')}
          </p>
          <h1 id="hero-title" className="hb-mapfirst__title">{t('Discover history, one card at a time.')}</h1>
          <p className="hb-mapfirst__lede" key={mode}>
            {mode === 'future'
              ? t('All {n} cards in the archive: a preview of the platform at full scale.', { n: sites.length })
              : t('The {n} places and objects our team has documented in 3D so far.', { n: sites.length })}
          </p>
        </header>

        <ArchiveStats stats={stats} />

        <div className="hb-mapfirst__regions">
          <div className="hb-mapfirst__regionbar">
            <h2 className="hb-mapfirst__h2">{t('Regions')}</h2>
            <p className="hb-mapfirst__count" role="status">
              {query.trim() ? tn('{n} card matches', '{n} cards match', matches.length) : cardsLabel(sites.length)}
            </p>
          </div>
          <ul className="hb-mapfirst__regionlist">
            <li>
              <button type="button" className="hb-mapfirst__region hb-mapfirst__region--all" aria-pressed={!focusKey}
                onClick={() => focusRegion(null)}>
                <span>{t('All places')}</span><span className="hb-mapfirst__n">{matches.length}</span>
              </button>
            </li>
            {regions.map((item) => (
              <li key={item.id}>
                <button type="button" className="hb-mapfirst__region" aria-pressed={focusKey === item.id}
                  onClick={() => focusRegion(item.id)}>
                  <span>{t(item.name)}</span><span className="hb-mapfirst__n">{matchingIn.get(item.id) ?? 0}</span>
                </button>
              </li>
            ))}
          </ul>
          {region && <SmartLink href={region.href} className="hb-link">{t('Open the {name} deck', { name: t(region.name) })}</SmartLink>}
        </div>

        <section className="hb-mapfirst__preview" aria-labelledby="home-preview-title">
          <h2 id="home-preview-title" className="hb-mapfirst__preview-title" ref={previewHeading} tabIndex={-1}>
            {t('Flip through history')}
          </h2>
          <p className="sr-only" role="status">{drawn?.name}</p>
          {selected || visible.length > 0 ? (
            <div className="hb-mapfirst__preview-grid">
              <div className="hb-mapfirst__stack" data-stacked={visible.length > 1} ref={stackRef}>
                {selected ? <HeritageCard site={selected} headingLevel={3} priority /> : (
                  <FlipCard
                    flipped={Boolean(drawn)}
                    front={drawn && <HeritageCard site={drawn} headingLevel={3} priority />}
                    back={(
                      <>
                        <CardBack variant={region?.back} label={t(region?.name ?? 'All places')} />
                        {!drawn && <button type="button" className="hb-mapfirst__reveal"
                          aria-label={t('Draw a card')} onClick={reveal} />}
                      </>
                    )}
                  />
                )}
              </div>
              <div className="hb-mapfirst__preview-controls">
                {selected ? (
                  <>
                    <h3 className="hb-mapfirst__h2" tabIndex={-1} ref={selectedHeading}>{t('Selected card')}</h3>
                    <SmartLink href={selected.href} className="hb-link">{t('Open site record')}</SmartLink>
                    <button type="button" className="hb-btn" onClick={() => {
                      setSelected(null);
                      previewHeading.current?.focus();
                    }}>{t('Close')}</button>
                  </>
                ) : drawn ? (
                  <>
                    <button type="button" className="hb-btn hb-btn--ink" disabled={visible.length < 2}
                      onClick={draw}>{t('Draw another card')}</button>
                    <button type="button" className="hb-btn" onClick={previous}>{t('Previous')}</button>
                  </>
                ) : (
                  <p className="hb-mapfirst__preview-hint">{t('Select the card to reveal a random site.')}</p>
                )}
              </div>
            </div>
          ) : sites.length > 0 ? (
            <StatePanel kind="no-results" title={t('No cards match these filters')} headingLevel={3} compact />
          ) : (
            <StatePanel title={t('No heritage cards yet')} headingLevel={3} compact
              description={t('The archive is currently empty. Site records will appear after research and review; the map and collections remain available to explore.')} />
          )}
        </section>

        <div className="hb-mapfirst__actions hb-hero__actions">
          <SmartLink href="/explore" className="hb-btn hb-btn--ink">{t('Explore Cards')}</SmartLink>
          <SmartLink href="/decks" className="hb-btn">{t('Browse decks')}</SmartLink>
          <SmartLink href="/map" className="hb-link">{t('Full map with filters')}</SmartLink>
        </div>
        <nav className="hb-mapfirst__more" aria-label={t('About the project')}>
          <ul>
            {MORE_LINKS.map((item) => <li key={item.href}><SmartLink href={item.href}>{t(item.label)}</SmartLink></li>)}
          </ul>
        </nav>
      </aside>
    </section>
  );
}
