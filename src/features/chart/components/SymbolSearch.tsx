import { useCallback, useEffect, useRef, useState } from 'react';
import { SearchInput } from '@/shared/ui/SearchInput';
import { fetchExchangeInfo, searchSymbols } from '@/shared/api/binance';
import { useAppStore } from '@/shared/stores/appStore';
import { useI18n } from '@/shared/i18n';
import type { SymbolInfo } from '@/shared/types/market';

export function SymbolSearch() {
  const { activeSymbol, setActiveSymbol } = useAppStore();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [allSymbols, setAllSymbols] = useState<SymbolInfo[]>([]);
  const [results, setResults] = useState<SymbolInfo[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchExchangeInfo().then(setAllSymbols).catch(console.error);
  }, []);

  useEffect(() => {
    if (query.length > 0) {
      setResults(searchSymbols(allSymbols, query).slice(0, 50));
    } else {
      setResults(allSymbols.slice(0, 50));
    }
  }, [query, allSymbols]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSelect = useCallback(
    (symbol: string) => {
      setActiveSymbol(symbol);
      setOpen(false);
      setQuery('');
    },
    [setActiveSymbol],
  );

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-semibold cursor-pointer transition-colors hover:bg-[var(--bg-tertiary)]"
        style={{ color: 'var(--text-primary)' }}
      >
        {activeSymbol}
        <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
          <path d="M2 4l3 3 3-3z" />
        </svg>
      </button>
      {open && (
        <div
          className="absolute left-0 top-full z-50 mt-1.5 w-72 rounded-lg border shadow-xl"
          style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
        >
          <div className="p-2.5">
            <SearchInput
              placeholder={t('search.symbolPlaceholder')}
              value={query}
              onValueChange={setQuery}
              autoFocus
            />
          </div>
          <div className="max-h-64 overflow-y-auto px-1.5 pb-1.5">
            {results.map((s) => (
              <button
                key={s.symbol}
                onClick={() => handleSelect(s.symbol)}
                className={`flex w-full items-center justify-between rounded-md px-3 py-1.5 text-sm cursor-pointer transition-colors ${
                  s.symbol === activeSymbol
                    ? 'text-[var(--accent-color)] bg-[var(--accent-color)]/10'
                    : 'text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
                }`}
              >
                <span className="font-medium">{s.baseAsset}</span>
                <span style={{ color: 'var(--text-secondary)' }}>{s.quoteAsset}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
