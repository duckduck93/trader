import { create } from 'zustand';
import type { ChartType, Timeframe } from '@/shared/types/market';

interface AppState {
  activeSymbol: string;
  timeframe: Timeframe;
  chartType: ChartType;
  setActiveSymbol: (symbol: string) => void;
  setTimeframe: (tf: Timeframe) => void;
  setChartType: (ct: ChartType) => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeSymbol: 'BTCUSDT',
  timeframe: '1h',
  chartType: 'Candlestick',
  setActiveSymbol: (symbol) => set({ activeSymbol: symbol }),
  setTimeframe: (timeframe) => set({ timeframe }),
  setChartType: (chartType) => set({ chartType }),
}));
