export { BacktestEngine } from './BacktestEngine';
export { SimulationEngine } from './SimulationEngine';
export type { SimulationState } from './SimulationEngine';
export { calculateMetrics } from './metrics';
export {
  createStrategy,
  STRATEGY_REGISTRY,
  SmaCrossoverStrategy,
  RsiStrategy,
  MacdStrategy,
  BollingerBounceStrategy,
} from './strategies';

export type {
  BacktestConfig,
  BacktestResult,
  BuiltinStrategyType,
  EquityPoint,
  OrderSide,
  Position,
  PositionSide,
  Signal,
  Strategy,
  StrategyContext,
  StrategyParam,
  Trade,
} from './types';

export { DEFAULT_CONFIG } from './types';
