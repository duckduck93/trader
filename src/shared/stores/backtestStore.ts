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

  // State
  isRunning: boolean;
  result: BacktestResult | null;

  // Actions
  togglePanel: () => void;
  setStrategyType: (type: BuiltinStrategyType) => void;
  setStrategyParams: (params: Record<string, number>) => void;
  updateConfig: (updates: Partial<BacktestConfig>) => void;
  setRunning: (running: boolean) => void;
  setResult: (result: BacktestResult | null) => void;
  reset: () => void;
}

export const useBacktestStore = create<BacktestState>((set) => ({
  panelOpen: false,
  strategyType: 'SMA_CROSSOVER',
  strategyParams: { fastPeriod: 10, slowPeriod: 20 },
  config: { ...DEFAULT_CONFIG },
  isRunning: false,
  result: null,

  togglePanel: () => set((s) => ({ panelOpen: !s.panelOpen })),
  setStrategyType: (strategyType) => set({ strategyType, result: null }),
  setStrategyParams: (strategyParams) => set({ strategyParams }),
  updateConfig: (updates) =>
    set((s) => ({ config: { ...s.config, ...updates } })),
  setRunning: (isRunning) => set({ isRunning }),
  setResult: (result) => set({ result, isRunning: false }),
  reset: () =>
    set({
      result: null,
      isRunning: false,
      config: { ...DEFAULT_CONFIG },
      strategyType: 'SMA_CROSSOVER',
      strategyParams: { fastPeriod: 10, slowPeriod: 20 },
    }),
}));
