import { useState } from 'react';
import { Button } from '@/shared/ui/Button';
import { WatchlistItem } from './WatchlistItem';
import { AddSymbolDialog } from './AddSymbolDialog';
import { useWatchlistStore } from '@/shared/stores/watchlistStore';
import { useWatchlistPrices } from '../hooks/useWatchlistPrices';
import { useI18n } from '@/shared/i18n';
import { EduTooltip } from '@/shared/ui/EduTooltip';

export function WatchlistPanel() {
  const { symbols, removeSymbol } = useWatchlistStore();
  const [addOpen, setAddOpen] = useState(false);
  const { t } = useI18n();

  // Subscribe to real-time prices
  useWatchlistPrices();

  return (
    <aside
      className="flex w-64 flex-col border-l"
      style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
    >
      <div
        className="flex items-center justify-between border-b px-3 py-2.5"
        style={{ borderColor: 'var(--border-color)' }}
      >
        <EduTooltip eduKey="edu.watchlist">
          <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
            {t('watchlist.title')}
          </span>
        </EduTooltip>
        <Button size="sm" variant="ghost" onClick={() => setAddOpen(true)}>
          +
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {symbols.map((symbol) => (
          <WatchlistItem key={symbol} symbol={symbol} onRemove={removeSymbol} />
        ))}
      </div>

      <AddSymbolDialog open={addOpen} onClose={() => setAddOpen(false)} />
    </aside>
  );
}
