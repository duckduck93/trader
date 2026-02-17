import type { OHLCV } from '@/shared/types/market';
import { calculateRSI, type RSIResult } from '@/core/indicators/rsi';
import type { Signal, Strategy, StrategyContext, StrategyParam } from '../types';

export class RsiStrategy implements Strategy {
  name = 'RSI Overbought/Oversold';
  description = 'Buy when RSI crosses above oversold level, sell when it crosses below overbought level';

  params: Record<string, StrategyParam> = {
    period: { label: 'RSI Period', defaultValue: 14, min: 2, max: 100, step: 1 },
    overbought: { label: 'Overbought', defaultValue: 70, min: 50, max: 95, step: 1 },
    oversold: { label: 'Oversold', defaultValue: 30, min: 5, max: 50, step: 1 },
  };

  private rsi: RSIResult[] = [];
  private period: number;
  private overbought: number;
  private oversold: number;

  constructor(params?: Record<string, number>) {
    this.period = params?.period ?? this.params.period.defaultValue;
    this.overbought = params?.overbought ?? this.params.overbought.defaultValue;
    this.oversold = params?.oversold ?? this.params.oversold.defaultValue;
  }

  init(data: OHLCV[]): void {
    this.rsi = calculateRSI(data, this.period);
  }

  next(ctx: StrategyContext): Signal | null {
    const current = this.getValueAtTime(ctx.bar.time);
    const prev = this.getPrevValueAtTime(ctx.bar.time);

    if (current === null || prev === null) return null;

    // RSI crosses above oversold → buy
    if (prev <= this.oversold && current > this.oversold && ctx.position !== 'long') {
      return { side: 'buy', label: `RSI ↑ ${current.toFixed(0)}` };
    }

    // RSI crosses below overbought → sell
    if (prev >= this.overbought && current < this.overbought && ctx.position !== 'short') {
      return { side: 'sell', label: `RSI ↓ ${current.toFixed(0)}` };
    }

    return null;
  }

  private getValueAtTime(time: number): number | null {
    const point = this.rsi.find((r) => r.time === time);
    return point?.value ?? null;
  }

  private getPrevValueAtTime(time: number): number | null {
    const idx = this.rsi.findIndex((r) => r.time === time);
    if (idx <= 0) return null;
    return this.rsi[idx - 1].value;
  }
}
