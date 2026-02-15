import { create } from 'zustand';

interface WatchlistItem {
  symbol: string;
  price: string;
  change: string;
  changePercent: string;
}

interface WatchlistState {
  symbols: string[];
  prices: Map<string, WatchlistItem>;
  addSymbol: (symbol: string) => void;
  removeSymbol: (symbol: string) => void;
  updatePrice: (symbol: string, data: Omit<WatchlistItem, 'symbol'>) => void;
}

function loadWatchlist(): string[] {
  try {
    const data = localStorage.getItem('tv-watchlist');
    return data ? JSON.parse(data) : ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'XRPUSDT'];
  } catch {
    return ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'XRPUSDT'];
  }
}

function saveWatchlist(symbols: string[]) {
  localStorage.setItem('tv-watchlist', JSON.stringify(symbols));
}

export const useWatchlistStore = create<WatchlistState>((set) => ({
  symbols: loadWatchlist(),
  prices: new Map(),

  addSymbol: (symbol) =>
    set((s) => {
      if (s.symbols.includes(symbol)) return s;
      const symbols = [...s.symbols, symbol];
      saveWatchlist(symbols);
      return { symbols };
    }),

  removeSymbol: (symbol) =>
    set((s) => {
      const symbols = s.symbols.filter((sym) => sym !== symbol);
      saveWatchlist(symbols);
      return { symbols };
    }),

  updatePrice: (symbol, data) =>
    set((s) => {
      const prices = new Map(s.prices);
      prices.set(symbol, { symbol, ...data });
      return { prices };
    }),
}));
