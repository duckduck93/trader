import { create } from 'zustand';
import type { BacktestConfig, BuiltinStrategyType, Position, Signal, Trade, EquityPoint } from '@/core/backtest-engine/types';
import { DEFAULT_CONFIG } from '@/core/backtest-engine/types';
import type { OHLCV } from '@/shared/types/market';

export type PlaybackStatus = 'idle' | 'loading' | 'ready' | 'playing' | 'paused' | 'finished';
export type PlaybackSpeed = 0.5 | 1 | 2 | 5 | 10;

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
  symbol: string;
  timeframe: string;

  // Current step data
  currentBar: OHLCV | null;
  currentSignal: Signal | null;
  currentPosition: Position | null;
  currentEquity: number;

  // Accumulated data
  trades: Trade[];
  equityCurve: EquityPoint[];
  visibleData: OHLCV[];

  // Actions - Config
  setStrategyType: (type: BuiltinStrategyType) => void;
  setStrategyParams: (params: Record<string, number>) => void;
  updateConfig: (updates: Partial<BacktestConfig>) => void;
  setStartDate: (date: string) => void;
  setEndDate: (date: string) => void;
  setSymbol: (symbol: string) => void;
  setTimeframe: (timeframe: string) => void;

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
  startDate: '',
  endDate: '',
  symbol: 'BTCUSDT',
  timeframe: '1h',

  // Current step data
  currentBar: null,
  currentSignal: null,
  currentPosition: null,
  currentEquity: DEFAULT_CONFIG.initialCapital,

  // Accumulated data
  trades: [],
  equityCurve: [],
  visibleData: [],

  // Actions - Config
  setStrategyType: (strategyType) => set({ strategyType }),
  setStrategyParams: (strategyParams) => set({ strategyParams }),
  updateConfig: (updates) =>
    set((s) => ({ config: { ...s.config, ...updates } })),
  setStartDate: (startDate) => set({ startDate }),
  setEndDate: (endDate) => set({ endDate }),
  setSymbol: (symbol) => set({ symbol }),
  setTimeframe: (timeframe) => set({ timeframe }),

  // Actions - Playback
  setStatus: (status) => set({ status }),
  setSpeed: (speed) => set({ speed }),

  // Actions - State updates
  updateSimulationState: (state) =>
    set({
      currentIndex: state.currentIndex,
      totalBars: state.totalBars,
      currentBar: state.bar,
      currentSignal: state.signal,
      currentPosition: state.position,
      currentEquity: state.equity,
      trades: state.trades,
      equityCurve: state.equityCurve,
      visibleData: state.visibleData,
      status: state.isFinished ? 'finished' : undefined,
      ...(state.isFinished ? { status: 'finished' as const } : {}),
    }),

  // Actions - Reset
  reset: () =>
    set({
      status: 'idle',
      speed: 1,
      currentIndex: -1,
      totalBars: 0,
      currentBar: null,
      currentSignal: null,
      currentPosition: null,
      currentEquity: DEFAULT_CONFIG.initialCapital,
      trades: [],
      equityCurve: [],
      visibleData: [],
    }),
}));
