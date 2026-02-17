import { ChartContainer } from './ChartContainer';
import { IndicatorPane } from './IndicatorPane';
import { DrawingToolbar } from './DrawingToolbar';
import { WatchlistPanel } from '@/features/watchlist/components/WatchlistPanel';
import { AlertPanel } from '@/features/alerts/components/AlertPanel';
import { BacktestPanel } from '@/features/backtest/components/BacktestPanel';
import { useChartStore } from '@/shared/stores/chartStore';
import { useBacktestStore } from '@/shared/stores/backtestStore';
import { useChartData } from '../hooks/useChartData';
import { useAppStore } from '@/shared/stores/appStore';

const PANE_TYPES = ['RSI', 'MACD', 'Stochastic', 'ATR', 'Volume'];

export function ChartPage() {
  const { activeSymbol, timeframe } = useAppStore();
  const indicators = useChartStore((s) => s.indicators);
  const backtestOpen = useBacktestStore((s) => s.panelOpen);
  const { data } = useChartData(activeSymbol, timeframe);

  const paneIndicators = indicators.filter(
    (ind) => PANE_TYPES.includes(ind.type) && ind.visible,
  );

  return (
    <div className="flex flex-1 overflow-hidden">
      <DrawingToolbar />

      {/* Main chart area + indicator panes */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <ChartContainer />
        {paneIndicators.map((ind) => (
          <IndicatorPane key={ind.id} indicator={ind} data={data} />
        ))}
      </div>

      {/* Backtest Panel */}
      {backtestOpen && <BacktestPanel />}

      {/* Right sidebar: Watchlist + Alerts */}
      <div className="flex w-60 flex-col">
        <WatchlistPanel />
        <AlertPanel />
      </div>
    </div>
  );
}
