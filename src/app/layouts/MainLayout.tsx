import { Outlet } from 'react-router';
import { Header } from '@/features/chart/components/Header';

export function MainLayout() {
  return (
    <div className="flex h-full w-full flex-col" style={{ background: 'var(--bg-primary)' }}>
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Outlet />
      </div>
      <footer
        className="flex h-6 items-center border-t px-3 text-xs"
        style={{
          background: 'var(--bg-secondary)',
          borderColor: 'var(--border-color)',
          color: 'var(--text-secondary)',
        }}
      >
        <span>TradingView Clone</span>
        <span className="mx-2">|</span>
        <span>Binance Data</span>
      </footer>
    </div>
  );
}
