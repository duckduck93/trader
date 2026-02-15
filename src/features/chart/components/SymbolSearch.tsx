import { useCallback, useEffect, useRef, useState } from 'react';
import { SearchInput } from '@/shared/ui/SearchInput';
import { fetchExchangeInfo, searchSymbols } from '@/shared/api/binance';
import { useAppStore } from '@/shared/stores/appStore';
import type { SymbolInfo } from '@/shared/types/market';

export function SymbolSearch() {
  const { activeSymbol, setActiveSymbol } = useAppStore();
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
        className="flex items-center gap-1 rounded px-2 py-1 text-sm font-semibold cursor-pointer hover:bg-[var(--bg-tertiary)]"
        style={{ color: 'var(--text-primary)' }}
      >
        {activeSymbol}
        <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
          <path d="M2 4l3 3 3-3z" />
        </svg>
      </button>
      {open && (
        <div
          className="absolute left-0 top-full z-50 mt-1 w-72 rounded border shadow-lg"
          style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
        >
          <div className="p-2">
            <SearchInput
              placeholder="Search symbol..."
              value={query}
              onValueChange={setQuery}
              autoFocus
            />
          </div>
          <div className="max-h-64 overflow-y-auto">
            {results.map((s) => (
              <button
                key={s.symbol}
                onClick={() => handleSelect(s.symbol)}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-sm cursor-pointer ${
                  s.symbol === activeSymbol
                    ? 'text-[var(--accent-color)]'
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
