import { Outlet, useLocation } from 'react-router';
import { Header } from '@/features/chart/components/Header';
import { useI18n } from '@/shared/i18n';

export function MainLayout() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const hideFooter = pathname.startsWith('/backtest');

  return (
    <div className="flex h-full w-full flex-col" style={{ background: 'var(--bg-primary)' }}>
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Outlet />
      </div>
      {!hideFooter && (
        <footer
          className="flex h-7 items-center border-t px-4 text-[11px]"
          style={{
            background: 'var(--bg-secondary)',
            borderColor: 'var(--border-color)',
            color: 'var(--text-secondary)',
          }}
        >
          <span>{t('header.tradingViewClone')}</span>
          <span className="mx-2 opacity-40">|</span>
          <span>{t('header.binanceData')}</span>
        </footer>
      )}
    </div>
  );
}
