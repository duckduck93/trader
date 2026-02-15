import type { Timeframe } from '@/shared/types/market';

const WS_BASE = 'wss://stream.binance.com:9443/ws';

type KlineCallback = (data: {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  isFinal: boolean;
}) => void;

type MiniTickerCallback = (data: {
  symbol: string;
  close: string;
  open: string;
  high: string;
  low: string;
  volume: string;
  quoteVolume: string;
  eventTime: number;
}) => void;

class BinanceWebSocketManager {
  private connections = new Map<string, WebSocket>();
  private reconnectTimers = new Map<string, ReturnType<typeof setTimeout>>();

  subscribeKline(symbol: string, interval: Timeframe, callback: KlineCallback): () => void {
    const stream = `${symbol.toLowerCase()}@kline_${interval}`;
    const key = `kline_${stream}`;

    this.cleanup(key);

    const ws = new WebSocket(`${WS_BASE}/${stream}`);
    this.connections.set(key, ws);

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      const k = msg.k;
      callback({
        time: k.t / 1000,
        open: parseFloat(k.o),
        high: parseFloat(k.h),
        low: parseFloat(k.l),
        close: parseFloat(k.c),
        volume: parseFloat(k.v),
        isFinal: k.x,
      });
    };

    ws.onclose = () => {
      if (this.connections.has(key)) {
        const timer = setTimeout(() => {
          if (this.connections.has(key)) {
            this.subscribeKline(symbol, interval, callback);
          }
        }, 3000);
        this.reconnectTimers.set(key, timer);
      }
    };

    ws.onerror = () => ws.close();

    return () => this.cleanup(key);
  }

  subscribeMiniTickers(symbols: string[], callback: MiniTickerCallback): () => void {
    const key = 'miniTickers';
    this.cleanup(key);

    if (symbols.length === 0) return () => {};

    const streams = symbols.map((s) => `${s.toLowerCase()}@miniTicker`).join('/');
    const ws = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);
    this.connections.set(key, ws);

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      const d = msg.data;
      if (d) {
        callback({
          symbol: d.s,
          close: d.c,
          open: d.o,
          high: d.h,
          low: d.l,
          volume: d.v,
          quoteVolume: d.q,
          eventTime: d.E,
        });
      }
    };

    ws.onclose = () => {
      if (this.connections.has(key)) {
        const timer = setTimeout(() => {
          if (this.connections.has(key)) {
            this.subscribeMiniTickers(symbols, callback);
          }
        }, 3000);
        this.reconnectTimers.set(key, timer);
      }
    };

    ws.onerror = () => ws.close();

    return () => this.cleanup(key);
  }

  private cleanup(key: string) {
    const existing = this.connections.get(key);
    if (existing) {
      this.connections.delete(key);
      existing.close();
    }
    const timer = this.reconnectTimers.get(key);
    if (timer) {
      clearTimeout(timer);
      this.reconnectTimers.delete(key);
    }
  }

  disconnectAll() {
    for (const key of this.connections.keys()) {
      this.cleanup(key);
    }
  }
}

export const wsManager = new BinanceWebSocketManager();
