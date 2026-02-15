import { useEffect, useRef, useState, useCallback } from 'react';
import { fetchKlines } from '@/shared/api/binance';
import { wsManager } from '@/shared/api/binanceWebSocket';
import type { OHLCV, Timeframe } from '@/shared/types/market';

export function useChartData(symbol: string, timeframe: Timeframe) {
  const [data, setData] = useState<OHLCV[]>([]);
  const [loading, setLoading] = useState(true);
  const latestBar = useRef<OHLCV | null>(null);
  const loadingMore = useRef(false);
  const hasMore = useRef(true);

  // Reset state on symbol/timeframe change
  useEffect(() => {
    hasMore.current = true;
    loadingMore.current = false;
  }, [symbol, timeframe]);

  // Fetch initial data
  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetchKlines(symbol, timeframe, 500)
      .then((klines) => {
        if (!cancelled) {
          setData(klines);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch klines:', err);
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [symbol, timeframe]);

  // Subscribe to WebSocket for real-time updates
  useEffect(() => {
    const unsubscribe = wsManager.subscribeKline(symbol, timeframe, (bar) => {
      latestBar.current = bar;
    });

    return unsubscribe;
  }, [symbol, timeframe]);

  // Load older data when scrolling to the past
  const loadMore = useCallback(async (): Promise<OHLCV[] | null> => {
    if (loadingMore.current || !hasMore.current || data.length === 0) return null;

    loadingMore.current = true;
    try {
      // endTime = oldest bar's time in milliseconds (exclusive, so subtract 1ms)
      const oldestTime = data[0].time;
      const endTime = oldestTime * 1000 - 1;
      const olderBars = await fetchKlines(symbol, timeframe, 500, endTime);

      if (olderBars.length === 0) {
        hasMore.current = false;
        return null;
      }

      // Filter duplicates
      const newBars = olderBars.filter((bar) => bar.time < oldestTime);
      if (newBars.length === 0) {
        hasMore.current = false;
        return null;
      }

      // If fewer bars returned than requested, no more history
      if (olderBars.length < 500) {
        hasMore.current = false;
      }

      const merged = [...newBars, ...data];
      setData(merged);
      return newBars;
    } catch (err) {
      console.error('Failed to load more klines:', err);
      return null;
    } finally {
      loadingMore.current = false;
    }
  }, [data, symbol, timeframe]);

  return { data, loading, latestBar, loadMore };
}
