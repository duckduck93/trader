import { Outlet } from 'react-router';
import { Header } from '@/features/chart/components/Header';

export function MainLayout() {
  return (
    <div className="flex h-full w-full flex-col" style={{ background: 'var(--bg-primary)' }}>
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
}
