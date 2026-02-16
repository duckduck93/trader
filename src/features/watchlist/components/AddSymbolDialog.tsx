import { useEffect, useState } from 'react';
import { Modal } from '@/shared/ui/Modal';
import { SearchInput } from '@/shared/ui/SearchInput';
import { fetchExchangeInfo, searchSymbols } from '@/shared/api/binance';
import { useWatchlistStore } from '@/shared/stores/watchlistStore';
import { useI18n } from '@/shared/i18n';
import type { SymbolInfo } from '@/shared/types/market';

interface AddSymbolDialogProps {
  open: boolean;
  onClose: () => void;
}

export function AddSymbolDialog({ open, onClose }: AddSymbolDialogProps) {
  const [query, setQuery] = useState('');
  const [allSymbols, setAllSymbols] = useState<SymbolInfo[]>([]);
  const [results, setResults] = useState<SymbolInfo[]>([]);
  const { addSymbol, symbols } = useWatchlistStore();
  const { t } = useI18n();

  useEffect(() => {
    if (open && allSymbols.length === 0) {
      fetchExchangeInfo().then(setAllSymbols).catch(console.error);
    }
  }, [open, allSymbols.length]);

  useEffect(() => {
    if (query.length > 0) {
      setResults(searchSymbols(allSymbols, query).slice(0, 30));
    } else {
      setResults(allSymbols.slice(0, 30));
    }
  }, [query, allSymbols]);

  const handleAdd = (symbol: string) => {
    addSymbol(symbol);
    onClose();
    setQuery('');
  };

  return (
    <Modal open={open} onClose={onClose} title={t('watchlist.addSymbol')}>
      <SearchInput
        placeholder={t('watchlist.searchPlaceholder')}
        value={query}
        onValueChange={setQuery}
        autoFocus
        className="mb-3"
      />
      <div className="max-h-48 overflow-y-auto">
        {results.map((s) => {
          const inList = symbols.includes(s.symbol);
          return (
            <button
              key={s.symbol}
              onClick={() => !inList && handleAdd(s.symbol)}
              disabled={inList}
              className={`flex w-full items-center justify-between rounded-md px-3 py-1.5 text-sm transition-colors ${
                inList
                  ? 'opacity-40'
                  : 'cursor-pointer hover:bg-[var(--bg-tertiary)]'
              }`}
              style={{ color: 'var(--text-primary)' }}
            >
              <span className="font-medium">{s.baseAsset}/{s.quoteAsset}</span>
              {inList && (
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{t('watchlist.added')}</span>
              )}
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
