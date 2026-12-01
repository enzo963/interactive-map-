import { useLayoutEffect, useMemo } from 'react';
import useDocumentTitle from '../hooks/useDocumentTitle';
import HomeMap from '../components/home/HomeMap';
import { useSites } from '../display/DisplayModeContext';
import { getArchiveStats } from '../utils/archiveStats';
import '../styles/home-polish.css';

/**
 * Home: a single-screen map. Navbar and Footer are rendered once by App.jsx; on this page the map and its
 * panel fill the window and the document does not scroll (`data-view="landing"`, src/styles/home-landing.css).
 * The sections that used to follow the map live on their own pages: governorate and special decks on /decks,
 * card types on /about, drawing a card on /explore, the team's documentation on /our-work.
 */
export default function Home() {
  useDocumentTitle('History in Cards');
  useLandingView();
  const sites = useSites();
  const stats = useMemo(() => getArchiveStats(sites), [sites]);

  return (
    <main id="main" tabIndex={-1} className="hb-home hb-home--polished hb-home--map hb-home--landing">
      <HomeMap sites={sites} stats={stats} />
    </main>
  );
}

/** Marks the document while Home is mounted so only this page locks page scrolling. */
function useLandingView() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.view = 'landing';
    return () => { delete root.dataset.view; };
  }, []);
}
