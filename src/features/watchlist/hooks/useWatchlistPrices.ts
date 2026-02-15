import { useEffect } from 'react';
import { wsManager } from '@/shared/api/binanceWebSocket';
import { useWatchlistStore } from '@/shared/stores/watchlistStore';

export function useWatchlistPrices() {
  const { symbols, updatePrice } = useWatchlistStore();

  useEffect(() => {
    if (symbols.length === 0) return;

    const unsubscribe = wsManager.subscribeMiniTickers(symbols, (data) => {
      const prevPrice = useWatchlistStore.getState().prices.get(data.symbol);
      const openPrice = parseFloat(data.open);
      const closePrice = parseFloat(data.close);
      const change = closePrice - openPrice;
      const changePercent = openPrice !== 0 ? (change / openPrice) * 100 : 0;

      updatePrice(data.symbol, {
        price: parseFloat(data.close).toFixed(2),
        change: change.toFixed(2),
        changePercent: changePercent.toFixed(2),
      });

      void prevPrice;
    });

    return unsubscribe;
  }, [symbols, updatePrice]);
}
