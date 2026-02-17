import type { BuiltinStrategyType, Strategy } from '../types';
import { SmaCrossoverStrategy } from './smaCrossover';
import { RsiStrategy } from './rsiStrategy';
import { MacdStrategy } from './macdStrategy';
import { BollingerBounceStrategy } from './bollingerStrategy';
import { DuckStrategy } from './duckStrategy';

export { SmaCrossoverStrategy } from './smaCrossover';
export { RsiStrategy } from './rsiStrategy';
export { MacdStrategy } from './macdStrategy';
export { BollingerBounceStrategy } from './bollingerStrategy';
export { DuckStrategy } from './duckStrategy';

export function createStrategy(
  type: BuiltinStrategyType,
  params?: Record<string, number>,
): Strategy {
  switch (type) {
    case 'SMA_CROSSOVER':
      return new SmaCrossoverStrategy(params);
    case 'RSI_OVERBOUGHT_OVERSOLD':
      return new RsiStrategy(params);
    case 'MACD_CROSSOVER':
      return new MacdStrategy(params);
    case 'BOLLINGER_BOUNCE':
      return new BollingerBounceStrategy(params);
    case 'DUCK_STRATEGY':
      return new DuckStrategy(params);
  }
}

export interface StrategyMeta {
  type: BuiltinStrategyType;
  name: string;
  description: string;
  defaultParams: Record<string, number>;
}

export const STRATEGY_REGISTRY: StrategyMeta[] = [
  {
    type: 'SMA_CROSSOVER',
    name: 'SMA Crossover',
    description: 'Buy when fast SMA crosses above slow SMA, sell when it crosses below',
    defaultParams: { fastPeriod: 10, slowPeriod: 20 },
  },
  {
    type: 'RSI_OVERBOUGHT_OVERSOLD',
    name: 'RSI Overbought/Oversold',
    description: 'Buy when RSI crosses above oversold level, sell when it crosses below overbought',
    defaultParams: { period: 14, overbought: 70, oversold: 30 },
  },
  {
    type: 'MACD_CROSSOVER',
    name: 'MACD Crossover',
    description: 'Buy when MACD crosses above signal line, sell when it crosses below',
    defaultParams: { fast: 12, slow: 26, signal: 9 },
  },
  {
    type: 'BOLLINGER_BOUNCE',
    name: 'Bollinger Bands Bounce',
    description: 'Buy when price touches lower band, sell when it touches upper band',
    defaultParams: { period: 20, stdDev: 2 },
  },
  {
    type: 'DUCK_STRATEGY',
    name: 'Duck Strategy (OB + FVG)',
    description: 'Score-based long strategy using Order Blocks and Fair Value Gaps',
    defaultParams: { swingLength: 5, obScore: 40, fvgScore: 30, entryThreshold: 40, exitThreshold: 40, maxAge: 100 },
  },
];
