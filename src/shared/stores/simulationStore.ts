import { create } from 'zustand';
import type { BacktestConfig, BuiltinStrategyType, Position, Signal, Trade, EquityPoint } from '@/core/backtest-engine/types';
import { DEFAULT_CONFIG } from '@/core/backtest-engine/types';
import type { OHLCV } from '@/shared/types/market';

export type PlaybackStatus = 'idle' | 'loading' | 'ready' | 'playing' | 'paused' | 'finished';
export type PlaybackSpeed = 0.5 | 1 | 2 | 5 | 10;
export type PerformancePanelTab = 'overview' | 'tradeList' | 'charts';

function defaultStartDate() {
  return new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function defaultEndDate() {
  return new Date().toISOString().slice(0, 10);
}

interface SimulationStoreState {
  // Playback
  status: PlaybackStatus;
  speed: PlaybackSpeed;
  currentIndex: number;
  totalBars: number;

  // Strategy config
  strategyType: BuiltinStrategyType;
  strategyParams: Record<string, number>;
  config: BacktestConfig;
  startDate: string;
  endDate: string;

  // Current step data
  currentBar: OHLCV | null;
  currentSignal: Signal | null;
  currentPosition: Position | null;
  currentEquity: number;

  // Accumulated data
  trades: Trade[];
  equityCurve: EquityPoint[];
  visibleData: OHLCV[];

  // Performance panel
  performancePanelOpen: boolean;
  performancePanelTab: PerformancePanelTab;

  // Actions - Config
  setStrategyType: (type: BuiltinStrategyType) => void;
  setStrategyParams: (params: Record<string, number>) => void;
  updateConfig: (updates: Partial<BacktestConfig>) => void;
  setStartDate: (date: string) => void;
  setEndDate: (date: string) => void;

  // Actions - Playback
  setStatus: (status: PlaybackStatus) => void;
  setSpeed: (speed: PlaybackSpeed) => void;

  // Actions - State updates
  updateSimulationState: (state: {
    currentIndex: number;
    totalBars: number;
    bar: OHLCV | null;
    signal: Signal | null;
    position: Position | null;
    equity: number;
    trades: Trade[];
    equityCurve: EquityPoint[];
    visibleData: OHLCV[];
    isFinished: boolean;
  }) => void;

  // Actions - Performance panel
  togglePerformancePanel: () => void;
  setPerformancePanelTab: (tab: PerformancePanelTab) => void;

  // Actions - Reset
  reset: () => void;
}

export const useSimulationStore = create<SimulationStoreState>((set) => ({
  // Playback
  status: 'idle',
  speed: 1,
  currentIndex: -1,
  totalBars: 0,

  // Strategy config
  strategyType: 'SMA_CROSSOVER',
  strategyParams: { fastPeriod: 10, slowPeriod: 20 },
  config: { ...DEFAULT_CONFIG },
  startDate: defaultStartDate(),
  endDate: defaultEndDate(),

  // Current step data
  currentBar: null,
  currentSignal: null,
  currentPosition: null,
  currentEquity: DEFAULT_CONFIG.initialCapital,

  // Accumulated data
  trades: [],
  equityCurve: [],
  visibleData: [],

  // Performance panel
  performancePanelOpen: false,
  performancePanelTab: 'overview',

  // Actions - Config
  setStrategyType: (strategyType) => set({ strategyType }),
  setStrategyParams: (strategyParams) => set({ strategyParams }),
  updateConfig: (updates) =>
    set((s) => ({ config: { ...s.config, ...updates } })),
  setStartDate: (startDate) => set({ startDate }),
  setEndDate: (endDate) => set({ endDate }),

  // Actions - Playback
  setStatus: (status) => set({ status }),
  setSpeed: (speed) => set({ speed }),

  // Actions - State updates
  updateSimulationState: (state) =>
    set((s) => ({
      currentIndex: state.currentIndex,
      totalBars: state.totalBars,
      currentBar: state.bar,
      currentSignal: state.signal,
      currentPosition: state.position,
      currentEquity: state.equity,
      trades: state.trades,
      equityCurve: state.equityCurve,
      visibleData: state.visibleData,
      ...(state.isFinished ? { status: 'finished' as const } : { status: s.status }),
    })),

  // Actions - Performance panel
  togglePerformancePanel: () => set((s) => ({ performancePanelOpen: !s.performancePanelOpen })),
  setPerformancePanelTab: (tab) => set({ performancePanelTab: tab }),

  // Actions - Reset
  reset: () =>
    set({
      status: 'idle',
      speed: 1,
      currentIndex: -1,
      totalBars: 0,
      startDate: defaultStartDate(),
      endDate: defaultEndDate(),
      currentBar: null,
      currentSignal: null,
      currentPosition: null,
      currentEquity: DEFAULT_CONFIG.initialCapital,
      trades: [],
      equityCurve: [],
      visibleData: [],
      performancePanelOpen: false,
      performancePanelTab: 'overview' as PerformancePanelTab,
    }),
}));
