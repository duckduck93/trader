import { useEffect, useRef, useCallback } from 'react';
import { LineSeries, type UTCTimestamp, type IPriceLine, type ISeriesPrimitive, type Time } from 'lightweight-charts';
import { ChartManager } from '@/core/chart-engine/ChartManager';
import { useChartData } from '../hooks/useChartData';
import { useAppStore } from '@/shared/stores/appStore';
import { useChartStore } from '@/shared/stores/chartStore';
import { useBacktestStore } from '@/shared/stores/backtestStore';
import { useTheme } from '@/app/providers/ThemeProvider';
import { useDrawings } from '../hooks/useDrawings';
import { useI18n } from '@/shared/i18n';
import { TradeMarkerPrimitive } from '@/core/backtest-engine/TradeMarkerPrimitive';
import {
  calculateSMA,
  calculateEMA,
  calculateBollingerBands,
  calculateVWAP,
  calculateIchimoku,
  calculateOrderBlocks,
  calculateFVG,
} from '@/core/indicators';
import { OrderBlockPrimitive } from '@/core/indicators/OrderBlockPrimitive';
import { FVGPrimitive } from '@/core/indicators/FVGPrimitive';
import { renderHorizontalLine } from '@/core/drawing-engine/tools/HorizontalLine';
import { renderFibonacci } from '@/core/drawing-engine/tools/FibonacciRetracement';
import { TrendLinePrimitive } from '@/core/drawing-engine/tools/TrendLine';
import { RayPrimitive } from '@/core/drawing-engine/tools/Ray';
import { VerticalLinePrimitive } from '@/core/drawing-engine/tools/VerticalLine';
import type { IndicatorConfig, OHLCV } from '@/shared/types/market';

function asTime(t: number) {
  return t as UTCTimestamp;
}

export function ChartContainer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const managerRef = useRef<ChartManager | null>(null);
  const animFrameRef = useRef<number>(0);
  const isInitialLoadRef = useRef(true);

  const { activeSymbol, timeframe, chartType } = useAppStore();
  const indicators = useChartStore((s) => s.indicators);
  const { theme } = useTheme();
  const { data, loading, latestBar, loadMore } = useChartData(activeSymbol, timeframe);
  const { drawings, handleChartClick, activeDrawingTool } = useDrawings();
  const { t } = useI18n();
  const backtestResult = useBacktestStore((s) => s.result);
  const highlightedTradeId = useBacktestStore((s) => s.highlightedTradeId);
  const drawingLinesRef = useRef<IPriceLine[]>([]);
  const drawingPrimitivesRef = useRef<ISeriesPrimitive<Time>[]>([]);
  const obPrimitivesRef = useRef<ISeriesPrimitive<Time>[]>([]);
  const tradeMarkerRef = useRef<TradeMarkerPrimitive | null>(null);

  // Create chart
  useEffect(() => {
    if (!containerRef.current) return;

    const manager = new ChartManager();
    manager.createChart(containerRef.current, theme);
    managerRef.current = manager;
    isInitialLoadRef.current = true;

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      manager.destroy();
      managerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSymbol, timeframe]);

  // Set data when loaded
  useEffect(() => {
    if (managerRef.current && data.length > 0) {
      managerRef.current.setData(data);
      if (isInitialLoadRef.current) {
        managerRef.current.getChart()?.timeScale().fitContent();
        isInitialLoadRef.current = false;
      }
    }
  }, [data]);

  // Update chart type
  useEffect(() => {
    managerRef.current?.setSeriesType(chartType, theme);
  }, [chartType, theme]);

  // Apply theme
  useEffect(() => {
    managerRef.current?.applyTheme(theme);
  }, [theme]);

  // Overlay indicators
  useEffect(() => {
    const manager = managerRef.current;
    if (!manager || data.length === 0) return;

    const chart = manager.getChart();
    if (!chart) return;

    // Remove old overlays
    for (const key of manager.getOverlays().keys()) {
      manager.removeOverlay(key);
    }

    // Remove old OB primitives
    const mainSeries = manager.getMainSeries();
    if (mainSeries) {
      for (const prim of obPrimitivesRef.current) {
        try { mainSeries.detachPrimitive(prim); } catch { /* series may have been recreated */ }
      }
    }
    obPrimitivesRef.current = [];

    // Add overlay indicators
    const overlayIndicators = indicators.filter((ind) =>
      ['SMA', 'EMA', 'BollingerBands', 'VWAP', 'Ichimoku', 'OrderBlock', 'FVG'].includes(ind.type) && ind.visible,
    );

    for (const ind of overlayIndicators) {
      if (ind.type === 'OrderBlock') {
        const series = manager.getMainSeries();
        if (!series) continue;
        const blocks = calculateOrderBlocks(data, ind.params.swingLength, ind.params.maxBlocks);
        // Build end time map: OB start time -> mitigated time or last data time
        const endTimes = new Map<number, number>();
        for (const block of blocks) {
          if (block.mitigated && block.mitigatedIndex < data.length) {
            endTimes.set(block.time, data[block.mitigatedIndex].time);
          } else {
            endTimes.set(block.time, data[data.length - 1].time);
          }
        }
        const prim = new OrderBlockPrimitive(blocks, endTimes);
        series.attachPrimitive(prim);
        obPrimitivesRef.current.push(prim);
      } else if (ind.type === 'FVG') {
        const series = manager.getMainSeries();
        if (!series) continue;
        const gaps = calculateFVG(data, ind.params.filterPercent, ind.params.maxGaps);
        const endTimes = new Map<number, number>();
        for (const gap of gaps) {
          if (gap.filled && gap.filledIndex < data.length) {
            endTimes.set(gap.time, data[gap.filledIndex].time);
          } else {
            endTimes.set(gap.time, data[data.length - 1].time);
          }
        }
        const prim = new FVGPrimitive(gaps, endTimes);
        series.attachPrimitive(prim);
        obPrimitivesRef.current.push(prim);
      } else {
        addOverlayToChart(manager, chart, ind, data);
      }
    }
  }, [indicators, data, theme]);

  // Render drawings
  useEffect(() => {
    const manager = managerRef.current;
    const series = manager?.getMainSeries();
    if (!manager || !series) return;

    // Remove old drawing lines
    for (const line of drawingLinesRef.current) {
      try { series.removePriceLine(line); } catch { /* series may have been recreated */ }
    }
    drawingLinesRef.current = [];

    // Detach old primitives
    for (const prim of drawingPrimitivesRef.current) {
      try { series.detachPrimitive(prim); } catch { /* series may have been recreated */ }
    }
    drawingPrimitivesRef.current = [];

    // Render each drawing
    for (const drawing of drawings) {
      if (!drawing.visible) continue;

      switch (drawing.type) {
        case 'HorizontalLine': {
          if (drawing.points.length >= 1) {
            const line = renderHorizontalLine(series, drawing.points[0].price, drawing.color);
            drawingLinesRef.current.push(line);
          }
          break;
        }
        case 'TrendLine': {
          if (drawing.points.length >= 2) {
            const prim = new TrendLinePrimitive(drawing.points, drawing.color, drawing.lineWidth);
            series.attachPrimitive(prim);
            drawingPrimitivesRef.current.push(prim);
          }
          break;
        }
        case 'Ray': {
          if (drawing.points.length >= 2) {
            const prim = new RayPrimitive(drawing.points, drawing.color, drawing.lineWidth);
            series.attachPrimitive(prim);
            drawingPrimitivesRef.current.push(prim);
          }
          break;
        }
        case 'VerticalLine': {
          if (drawing.points.length >= 1) {
            const prim = new VerticalLinePrimitive(drawing.points[0].time, drawing.color, drawing.lineWidth);
            series.attachPrimitive(prim);
            drawingPrimitivesRef.current.push(prim);
          }
          break;
        }
        case 'FibonacciRetracement': {
          if (drawing.points.length >= 2) {
            const lines = renderFibonacci(series, drawing.points, drawing.color);
            drawingLinesRef.current.push(...lines);
          }
          break;
        }
      }
    }
  }, [drawings, data]);

  // Render backtest trade markers (attach/detach on result change)
  useEffect(() => {
    const manager = managerRef.current;
    const series = manager?.getMainSeries();
    if (!manager || !series) return;

    // Remove old marker primitive
    if (tradeMarkerRef.current) {
      try { series.detachPrimitive(tradeMarkerRef.current); } catch { /* series may have been recreated */ }
      tradeMarkerRef.current = null;
    }

    // Attach new markers if backtest result exists
    if (backtestResult && backtestResult.trades.length > 0) {
      const prim = new TradeMarkerPrimitive(backtestResult.trades, highlightedTradeId);
      series.attachPrimitive(prim);
      tradeMarkerRef.current = prim;
    }
  }, [backtestResult, data]);

  // Update highlighted trade without recreating primitive
  useEffect(() => {
    if (tradeMarkerRef.current) {
      tradeMarkerRef.current.setHighlightedId(highlightedTradeId);
    }
  }, [highlightedTradeId]);

  // Scroll to highlighted trade
  useEffect(() => {
    if (!highlightedTradeId || !backtestResult || !managerRef.current) return;
    const chart = managerRef.current.getChart();
    if (!chart) return;

    const trade = backtestResult.trades.find((t) => t.id === highlightedTradeId);
    if (!trade) return;

    const timeScale = chart.timeScale();
    const from = (trade.entryTime - (trade.exitTime - trade.entryTime) * 0.3) as UTCTimestamp;
    const to = (trade.exitTime + (trade.exitTime - trade.entryTime) * 0.3) as UTCTimestamp;
    timeScale.setVisibleRange({ from, to });
  }, [highlightedTradeId, backtestResult]);

  // Handle chart clicks for drawing tools
  const onChartClick = useCallback(
    (e: MouseEvent) => {
      if (!activeDrawingTool || !managerRef.current) return;
      const chart = managerRef.current.getChart();
      const series = managerRef.current.getMainSeries();
      if (!chart || !series) return;

      const timeScale = chart.timeScale();
      const time = timeScale.coordinateToTime(e.offsetX);
      const price = series.coordinateToPrice(e.offsetY);

      if (time !== null && price !== null) {
        handleChartClick({ time: time as number, price: price as number });
      }
    },
    [activeDrawingTool, handleChartClick],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.addEventListener('click', onChartClick);
    return () => container.removeEventListener('click', onChartClick);
  }, [onChartClick]);

  // Load older data when scrolling near the start
  useEffect(() => {
    const manager = managerRef.current;
    const chart = manager?.getChart();
    if (!chart) return;

    const handler = () => {
      const logicalRange = chart.timeScale().getVisibleLogicalRange();
      if (!logicalRange) return;

      // When left edge of visible range is near the beginning of data, load more
      if (logicalRange.from < 10) {
        loadMore();
      }
    };

    chart.timeScale().subscribeVisibleLogicalRangeChange(handler);
    return () => {
      chart.timeScale().unsubscribeVisibleLogicalRangeChange(handler);
    };
  }, [data, loadMore]);

  // Real-time updates via animation frame
  useEffect(() => {
    const tick = () => {
      if (latestBar.current && managerRef.current) {
        managerRef.current.updateLastBar(latestBar.current);
      }
      animFrameRef.current = requestAnimationFrame(tick);
    };
    animFrameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [latestBar]);

  return (
    <div className="relative flex-1">
      {loading && (
        <div
          className="absolute inset-0 z-10 flex items-center justify-center"
          style={{ background: 'var(--bg-primary)' }}
        >
          <span style={{ color: 'var(--text-secondary)' }}>{t('chart.loading')}</span>
        </div>
      )}
      <div ref={containerRef} className="h-full w-full" style={{ cursor: activeDrawingTool ? 'crosshair' : undefined }} />
    </div>
  );
}

function addOverlayToChart(
  manager: ChartManager,
  chart: ReturnType<ChartManager['getChart']>,
  ind: IndicatorConfig,
  data: OHLCV[],
) {
  if (!chart) return;

  switch (ind.type) {
    case 'SMA': {
      const smaData = calculateSMA(data, ind.params.period);
      const series = chart.addSeries(LineSeries, { color: ind.color, lineWidth: 1 });
      series.setData(smaData.map((d) => ({ time: asTime(d.time), value: d.value })));
      manager.addOverlay(ind.id, series);
      break;
    }
    case 'EMA': {
      const emaData = calculateEMA(data, ind.params.period);
      const series = chart.addSeries(LineSeries, { color: ind.color, lineWidth: 1 });
      series.setData(emaData.map((d) => ({ time: asTime(d.time), value: d.value })));
      manager.addOverlay(ind.id, series);
      break;
    }
    case 'BollingerBands': {
      const bbData = calculateBollingerBands(data, ind.params.period, ind.params.stdDev);
      const upper = chart.addSeries(LineSeries, { color: ind.color ?? '#7e57c2', lineWidth: 1 });
      upper.setData(bbData.map((d) => ({ time: asTime(d.time), value: d.upper })));
      manager.addOverlay(`${ind.id}_upper`, upper);

      const middle = chart.addSeries(LineSeries, { color: ind.color ?? '#7e57c2', lineWidth: 1, lineStyle: 2 });
      middle.setData(bbData.map((d) => ({ time: asTime(d.time), value: d.middle })));
      manager.addOverlay(`${ind.id}_middle`, middle);

      const lower = chart.addSeries(LineSeries, { color: ind.color ?? '#7e57c2', lineWidth: 1 });
      lower.setData(bbData.map((d) => ({ time: asTime(d.time), value: d.lower })));
      manager.addOverlay(`${ind.id}_lower`, lower);
      break;
    }
    case 'VWAP': {
      const vwapData = calculateVWAP(data);
      const series = chart.addSeries(LineSeries, { color: ind.color, lineWidth: 1 });
      series.setData(vwapData.map((d) => ({ time: asTime(d.time), value: d.value })));
      manager.addOverlay(ind.id, series);
      break;
    }
    case 'Ichimoku': {
      const ichData = calculateIchimoku(data, ind.params.tenkan, ind.params.kijun, ind.params.senkouB);
      const tenkan = chart.addSeries(LineSeries, { color: '#0496ff', lineWidth: 1 });
      tenkan.setData(
        ichData.filter((d) => d.tenkan !== null).map((d) => ({ time: asTime(d.time), value: d.tenkan! })),
      );
      manager.addOverlay(`${ind.id}_tenkan`, tenkan);

      const kijun = chart.addSeries(LineSeries, { color: '#991515', lineWidth: 1 });
      kijun.setData(
        ichData.filter((d) => d.kijun !== null).map((d) => ({ time: asTime(d.time), value: d.kijun! })),
      );
      manager.addOverlay(`${ind.id}_kijun`, kijun);

      const senkouA = chart.addSeries(LineSeries, { color: '#459915', lineWidth: 1 });
      senkouA.setData(
        ichData.filter((d) => d.senkouA !== null).map((d) => ({ time: asTime(d.time), value: d.senkouA! })),
      );
      manager.addOverlay(`${ind.id}_senkouA`, senkouA);

      const senkouB = chart.addSeries(LineSeries, { color: '#991515', lineWidth: 1, lineStyle: 2 });
      senkouB.setData(
        ichData.filter((d) => d.senkouB !== null).map((d) => ({ time: asTime(d.time), value: d.senkouB! })),
      );
      manager.addOverlay(`${ind.id}_senkouB`, senkouB);
      break;
    }
  }
}
