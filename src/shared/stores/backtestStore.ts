import { create } from 'zustand';
import type { BacktestConfig, BacktestResult, BuiltinStrategyType } from '@/core/backtest-engine/types';
import { DEFAULT_CONFIG } from '@/core/backtest-engine/types';

interface BacktestState {
  // UI
  panelOpen: boolean;

  // Settings
  strategyType: BuiltinStrategyType;
  strategyParams: Record<string, number>;
  config: BacktestConfig;
  startDate: string; // YYYY-MM-DD or '' for no filter
  endDate: string;   // YYYY-MM-DD or '' for no filter

  // State
  isRunning: boolean;
  result: BacktestResult | null;
  highlightedTradeId: number | null;

  // Actions
  togglePanel: () => void;
  setStrategyType: (type: BuiltinStrategyType) => void;
  setStrategyParams: (params: Record<string, number>) => void;
  updateConfig: (updates: Partial<BacktestConfig>) => void;
  setStartDate: (date: string) => void;
  setEndDate: (date: string) => void;
  setRunning: (running: boolean) => void;
  setResult: (result: BacktestResult | null) => void;
  setHighlightedTradeId: (id: number | null) => void;
  reset: () => void;
}

export const useBacktestStore = create<BacktestState>((set) => ({
  panelOpen: false,
  strategyType: 'SMA_CROSSOVER',
  strategyParams: { fastPeriod: 10, slowPeriod: 20 },
  config: { ...DEFAULT_CONFIG },
  startDate: '',
  endDate: '',
  isRunning: false,
  result: null,
  highlightedTradeId: null,

  togglePanel: () => set((s) => ({ panelOpen: !s.panelOpen })),
  setStrategyType: (strategyType) => set({ strategyType, result: null, highlightedTradeId: null }),
  setStrategyParams: (strategyParams) => set({ strategyParams }),
  updateConfig: (updates) =>
    set((s) => ({ config: { ...s.config, ...updates } })),
  setStartDate: (startDate) => set({ startDate }),
  setEndDate: (endDate) => set({ endDate }),
  setRunning: (isRunning) => set({ isRunning }),
  setResult: (result) => set({ result, isRunning: false, highlightedTradeId: null }),
  setHighlightedTradeId: (highlightedTradeId) => set({ highlightedTradeId }),
  reset: () =>
    set({
      result: null,
      isRunning: false,
      config: { ...DEFAULT_CONFIG },
      strategyType: 'SMA_CROSSOVER',
      strategyParams: { fastPeriod: 10, slowPeriod: 20 },
      startDate: '',
      endDate: '',
      highlightedTradeId: null,
    }),
}));
