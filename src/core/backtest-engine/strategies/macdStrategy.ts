import type { OHLCV } from '@/shared/types/market';
import { calculateMACD, type MACDResult } from '@/core/indicators/macd';
import type { Signal, Strategy, StrategyContext, StrategyParam } from '../types';

export class MacdStrategy implements Strategy {
  name = 'MACD Crossover';
  description = 'Buy when MACD crosses above signal line, sell when it crosses below';

  params: Record<string, StrategyParam> = {
    fast: { label: 'Fast Period', defaultValue: 12, min: 2, max: 100, step: 1 },
    slow: { label: 'Slow Period', defaultValue: 26, min: 5, max: 200, step: 1 },
    signal: { label: 'Signal Period', defaultValue: 9, min: 2, max: 50, step: 1 },
  };

  private macd: MACDResult[] = [];
  private fast: number;
  private slow: number;
  private signal: number;

  constructor(params?: Record<string, number>) {
    this.fast = params?.fast ?? this.params.fast.defaultValue;
    this.slow = params?.slow ?? this.params.slow.defaultValue;
    this.signal = params?.signal ?? this.params.signal.defaultValue;
  }

  init(data: OHLCV[]): void {
    this.macd = calculateMACD(data, this.fast, this.slow, this.signal);
  }

  next(ctx: StrategyContext): Signal | null {
    const current = this.getValueAtTime(ctx.bar.time);
    const prev = this.getPrevValueAtTime(ctx.bar.time);

    if (!current || !prev) return null;

    // MACD crosses above signal → buy
    if (prev.macd <= prev.signal && current.macd > current.signal && ctx.position !== 'long') {
      return { side: 'buy', label: 'MACD Cross ↑' };
    }

    // MACD crosses below signal → sell
    if (prev.macd >= prev.signal && current.macd < current.signal && ctx.position !== 'short') {
      return { side: 'sell', label: 'MACD Cross ↓' };
    }

    return null;
  }

  private getValueAtTime(time: number): MACDResult | null {
    return this.macd.find((m) => m.time === time) ?? null;
  }

  private getPrevValueAtTime(time: number): MACDResult | null {
    const idx = this.macd.findIndex((m) => m.time === time);
    if (idx <= 0) return null;
    return this.macd[idx - 1];
  }
}
