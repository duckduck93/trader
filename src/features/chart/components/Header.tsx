import { useNavigate, useLocation } from 'react-router';
import { SymbolSearch } from './SymbolSearch';
import { TimeframeSelector } from './TimeframeSelector';
import { ChartTypeSelector } from './ChartTypeSelector';
import { IndicatorSelector } from './IndicatorSelector';
import { LanguageSelector } from './LanguageSelector';
import { useTheme } from '@/app/providers/ThemeProvider';
import { useI18n } from '@/shared/i18n';
import { useBacktestStore } from '@/shared/stores/backtestStore';
import { Button } from '@/shared/ui/Button';

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const panelOpen = useBacktestStore((s) => s.panelOpen);
  const togglePanel = useBacktestStore((s) => s.togglePanel);
  const isBacktestPage = location.pathname === '/backtest';

  return (
    <header
      className="flex h-11 items-center gap-1.5 border-b px-3"
      style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
    >
      <SymbolSearch />
      <div className="mx-1.5 h-5 w-px" style={{ background: 'var(--border-color)', opacity: 0.5 }} />
      <TimeframeSelector />
      <div className="mx-1.5 h-5 w-px" style={{ background: 'var(--border-color)', opacity: 0.5 }} />
      <ChartTypeSelector />
      <div className="mx-1.5 h-5 w-px" style={{ background: 'var(--border-color)', opacity: 0.5 }} />
      <IndicatorSelector />
      <div className="mx-1.5 h-5 w-px" style={{ background: 'var(--border-color)', opacity: 0.5 }} />
      <Button size="sm" variant="ghost" active={panelOpen} onClick={togglePanel}>
        {t('backtest.title')}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        active={isBacktestPage}
        onClick={() => navigate(isBacktestPage ? '/' : '/backtest')}
      >
        {t('simulation.title')}
      </Button>
      <div className="flex-1" />
      <LanguageSelector />
      <Button size="sm" variant="ghost" onClick={toggleTheme}>
        {theme === 'dark' ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="5" />
            <line x1="12" y1="1" x2="12" y2="3" />
            <line x1="12" y1="21" x2="12" y2="23" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="1" y1="12" x2="3" y2="12" />
            <line x1="21" y1="12" x2="23" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
          </svg>
        )}
      </Button>
    </header>
  );
}
