import { useAppStore } from '@/shared/stores/appStore';
import { useWatchlistStore } from '@/shared/stores/watchlistStore';

interface WatchlistItemProps {
  symbol: string;
  onRemove: (symbol: string) => void;
}

export function WatchlistItem({ symbol, onRemove }: WatchlistItemProps) {
  const { activeSymbol, setActiveSymbol } = useAppStore();
  const priceData = useWatchlistStore((s) => s.prices.get(symbol));
  const isActive = activeSymbol === symbol;
  const isUp = priceData ? parseFloat(priceData.change) >= 0 : true;

  return (
    <div
      className={`flex items-center justify-between px-3 py-1.5 cursor-pointer text-xs transition-colors ${
        isActive ? 'bg-[var(--bg-tertiary)]' : 'hover:bg-[var(--bg-tertiary)]'
      }`}
      onClick={() => setActiveSymbol(symbol)}
    >
      <div className="flex flex-col">
        <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
          {symbol.replace('USDT', '')}
        </span>
        <span style={{ color: 'var(--text-secondary)' }}>USDT</span>
      </div>

      <div className="flex flex-col items-end">
        <span style={{ color: 'var(--text-primary)' }}>
          {priceData?.price ?? '—'}
        </span>
        <span style={{ color: isUp ? 'var(--up-color)' : 'var(--down-color)' }}>
          {priceData ? `${isUp ? '+' : ''}${priceData.changePercent}%` : '—'}
        </span>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove(symbol);
        }}
        className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
        style={{ color: 'var(--text-secondary)' }}
      >
        &times;
      </button>
    </div>
  );
}
