import type { IndicatorType } from '@/shared/types/market';

export { calculateSMA } from './sma';
export { calculateEMA } from './ema';
export { calculateRSI } from './rsi';
export { calculateMACD } from './macd';
export { calculateBollingerBands } from './bollingerBands';
export { calculateVolumeMA } from './volume';
export { calculateVWAP } from './vwap';
export { calculateStochastic } from './stochastic';
export { calculateATR } from './atr';
export { calculateIchimoku } from './ichimoku';

interface IndicatorMeta {
  name: string;
  type: IndicatorType;
  overlay: boolean;
  defaultParams: Record<string, number>;
  defaultColor: string;
}

export const INDICATOR_REGISTRY: IndicatorMeta[] = [
  { name: 'SMA', type: 'SMA', overlay: true, defaultParams: { period: 20 }, defaultColor: '#2196f3' },
  { name: 'EMA', type: 'EMA', overlay: true, defaultParams: { period: 20 }, defaultColor: '#ff9800' },
  { name: 'RSI', type: 'RSI', overlay: false, defaultParams: { period: 14 }, defaultColor: '#ab47bc' },
  { name: 'MACD', type: 'MACD', overlay: false, defaultParams: { fast: 12, slow: 26, signal: 9 }, defaultColor: '#2196f3' },
  { name: 'Bollinger Bands', type: 'BollingerBands', overlay: true, defaultParams: { period: 20, stdDev: 2 }, defaultColor: '#7e57c2' },
  { name: 'Volume', type: 'Volume', overlay: false, defaultParams: { maPeriod: 20 }, defaultColor: '#26a69a' },
  { name: 'VWAP', type: 'VWAP', overlay: true, defaultParams: {}, defaultColor: '#e91e63' },
  { name: 'Stochastic', type: 'Stochastic', overlay: false, defaultParams: { k: 14, d: 3, smooth: 3 }, defaultColor: '#2196f3' },
  { name: 'ATR', type: 'ATR', overlay: false, defaultParams: { period: 14 }, defaultColor: '#ff5722' },
  { name: 'Ichimoku', type: 'Ichimoku', overlay: true, defaultParams: { tenkan: 9, kijun: 26, senkouB: 52 }, defaultColor: '#e91e63' },
];
