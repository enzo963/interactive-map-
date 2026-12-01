import { createContext, useContext } from 'react';
import { getSitesForMode } from '../services/siteService';

/**
 * Display mode. 'current' (the default) shows the sites the team has researched or documented;
 * 'future' shows the whole archive as the platform's broader vision. Both read the same site records.
 */
export const DISPLAY_MODES = ['current', 'future'];
export const DEFAULT_DISPLAY_MODE = 'current';

export const DisplayModeContext = createContext({ mode: DEFAULT_DISPLAY_MODE, setMode: () => {} });

/** { mode, setMode } */
export function useDisplayMode() {
  return useContext(DisplayModeContext);
}

/** The site collection for the active display mode. Cached arrays: switching never recomputes the archive. */
export function useSites() {
  return getSitesForMode(useContext(DisplayModeContext).mode);
}
