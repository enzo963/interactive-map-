import { useDisplayMode } from '../../display/DisplayModeContext';
import { getSitesForMode } from '../../services/siteService';
import { formatCount } from '../../utils/archiveStats';
import { t } from '../../i18n';

const OPTIONS = [
  { mode: 'current', label: 'Current Project', hint: 'Places and objects our team has documented in 3D' },
  { mode: 'future', label: 'Future Vision', hint: 'Every card in the archive: where the platform is heading' },
];

/**
 * Current Project / Future Vision switch. Two pressed-state buttons rather than a checkbox, so each mode
 * is named, the active one is always visible, and the card count of each mode is shown before switching.
 */
export default function DisplayModeToggle() {
  const { mode, setMode } = useDisplayMode();
  return (
    <div className="hb-mode" role="group" aria-label={t('Display mode')} data-mode={mode}>
      {OPTIONS.map((option) => (
        <button key={option.mode} type="button" className="hb-mode__option" aria-pressed={mode === option.mode}
          title={t(option.hint)} onClick={() => setMode(option.mode)}>
          <span className="hb-mode__label">{t(option.label)}</span>
          <span className="hb-mode__count">{formatCount(getSitesForMode(option.mode).length)}</span>
        </button>
      ))}
    </div>
  );
}
