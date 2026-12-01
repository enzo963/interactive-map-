import { useCallback, useMemo, useState } from 'react';
import { DEFAULT_DISPLAY_MODE, DISPLAY_MODES, DisplayModeContext } from './DisplayModeContext';

/**
 * Holds the display mode for the session in memory only, so every visit opens on the Current Project
 * and switching never reloads the page or touches other preferences (language, theme, search).
 */
export default function DisplayModeProvider({ children, initialMode = DEFAULT_DISPLAY_MODE }) {
  const [mode, setModeState] = useState(DISPLAY_MODES.includes(initialMode) ? initialMode : DEFAULT_DISPLAY_MODE);
  const setMode = useCallback((next) => {
    if (DISPLAY_MODES.includes(next)) setModeState(next);
  }, []);
  const value = useMemo(() => ({ mode, setMode }), [mode, setMode]);
  return <DisplayModeContext.Provider value={value}>{children}</DisplayModeContext.Provider>;
}
