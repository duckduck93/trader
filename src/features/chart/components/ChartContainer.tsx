import { useEffect, useRef, useCallback, useState } from 'react';
import { LineSeries, type UTCTimestamp, type IPriceLine, type ISeriesPrimitive, type Time } from 'lightweight-charts';
import { ChartManager } from '@/core/chart-engine/ChartManager';
import { useChartData } from '../hooks/useChartData';
import { useAppStore } from '@/shared/stores/appStore';
import { useChartStore } from '@/shared/stores/chartStore';
import { useTheme } from '@/app/providers/ThemeProvider';
import { useDrawings } from '../hooks/useDrawings';
import { useI18n } from '@/shared/i18n';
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
import { ChartLegend, type OverlayLegendEntry } from './ChartLegend';
import { ChartTooltip } from './ChartTooltip';
import type { IndicatorConfig, OHLCV } from '@/shared/types/market';

function asTime(t: number) {
  return t as UTCTimestamp;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function computeOverlayData(ind: IndicatorConfig, data: OHLCV[]): any[] | null {
  switch (ind.type) {
    case 'SMA': return calculateSMA(data, ind.params.period);
    case 'EMA': return calculateEMA(data, ind.params.period);
    case 'BollingerBands': return calculateBollingerBands(data, ind.params.period, ind.params.stdDev);
    case 'VWAP': return calculateVWAP(data);
    case 'Ichimoku': return calculateIchimoku(data, ind.params.tenkan, ind.params.kijun, ind.params.senkouB);
    default: return null;
  }
}

export function buildOverlayEntries(
  indicators: IndicatorConfig[],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  dataMap: Map<string, any[]>,
  time: number,
): OverlayLegendEntry[] {
  const entries: OverlayLegendEntry[] = [];

  for (const ind of indicators) {
    if (!ind.visible) continue;
    const calcData = dataMap.get(ind.id);
    if (!calcData) continue;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const entry = calcData.find((d: any) => d.time === time);
    if (!entry) continue;

    switch (ind.type) {
      case 'SMA':
        entries.push({
          label: `SMA (${ind.params.period})`,
          color: ind.color || '#2196f3',
          values: [{ name: '', value: entry.value }],
        });
        break;
      case 'EMA':
        entries.push({
          label: `EMA (${ind.params.period})`,
          color: ind.color || '#ff9800',
          values: [{ name: '', value: entry.value }],
        });
        break;
      case 'BollingerBands':
        entries.push({
          label: `BB (${ind.params.period}, ${ind.params.stdDev})`,
          color: ind.color || '#7e57c2',
          values: [
            { name: 'U', value: entry.upper },
            { name: 'M', value: entry.middle },
            { name: 'L', value: entry.lower },
          ],
        });
        break;
      case 'VWAP':
        entries.push({
          label: 'VWAP',
          color: ind.color || '#e91e63',
          values: [{ name: '', value: entry.value }],
        });
        break;
      case 'Ichimoku':
        entries.push({
          label: 'Ichimoku',
          color: ind.color || '#e91e63',
          values: [
            ...(entry.tenkan != null ? [{ name: 'T', value: entry.tenkan, color: '#0496ff' }] : []),
            ...(entry.kijun != null ? [{ name: 'K', value: entry.kijun, color: '#991515' }] : []),
            ...(entry.senkouA != null ? [{ name: 'A', value: entry.senkouA, color: '#459915' }] : []),
            ...(entry.senkouB != null ? [{ name: 'B', value: entry.senkouB, color: '#991515' }] : []),
          ],
        });
        break;
    }
  }

  return entries;
}

export function ChartContainer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const managerRef = useRef<ChartManager | null>(null);
  const animFrameRef = useRef<number>(0);
  const isInitialLoadRef = useRef(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const indicatorDataRef = useRef<Map<string, any[]>>(new Map());

  const { activeSymbol, timeframe, chartType } = useAppStore();
  const indicators = useChartStore((s) => s.indicators);
  const { theme } = useTheme();
  const { data, loading, latestBar, loadMore } = useChartData(activeSymbol, timeframe);
  const { drawings, handleChartClick, activeDrawingTool } = useDrawings();
  const { t } = useI18n();
  const drawingLinesRef = useRef<IPriceLine[]>([]);
  const drawingPrimitivesRef = useRef<ISeriesPrimitive<Time>[]>([]);
  const obPrimitivesRef = useRef<ISeriesPrimitive<Time>[]>([]);

  // Legend state
  const [legendBar, setLegendBar] = useState<OHLCV | null>(null);
  const [overlayEntries, setOverlayEntries] = useState<OverlayLegendEntry[]>([]);

  // Tooltip state (right-click triggered)
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const [tooltipBar, setTooltipBar] = useState<OHLCV | null>(null);
  const [tooltipOverlays, setTooltipOverlays] = useState<OverlayLegendEntry[]>([]);
  const [containerSize, setContainerSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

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

    // Clear cached indicator data
    indicatorDataRef.current.clear();

    // Add overlay indicators
    const overlayIndicators = indicators.filter((ind) =>
      ['SMA', 'EMA', 'BollingerBands', 'VWAP', 'Ichimoku', 'OrderBlock', 'FVG'].includes(ind.type) && ind.visible,
    );

    for (const ind of overlayIndicators) {
      if (ind.type === 'OrderBlock') {
        const series = manager.getMainSeries();
        if (!series) continue;
        const blocks = calculateOrderBlocks(data, ind.params.swingLength, ind.params.maxBlocks);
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
        // Calculate and cache indicator data, then render series
        const calcData = computeOverlayData(ind, data);
        if (calcData) {
          indicatorDataRef.current.set(ind.id, calcData);
          addOverlaySeriesToChart(manager, chart, ind, calcData);
        }
      }
    }
  }, [indicators, data, theme]);

  // Track container size for tooltip positioning
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const obs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerSize({ w: entry.contentRect.width, h: entry.contentRect.height });
      }
    });
    obs.observe(container);
    setContainerSize({ w: container.clientWidth, h: container.clientHeight });
    return () => obs.disconnect();
  }, [activeSymbol, timeframe]);

  // Crosshair move subscription for legend
  useEffect(() => {
    const chart = managerRef.current?.getChart();
    if (!chart) return;

    // Initialize legend with latest bar
    if (data.length > 0) {
      const lastBar = data[data.length - 1];
      setLegendBar(lastBar);
      setOverlayEntries(buildOverlayEntries(indicators, indicatorDataRef.current, lastBar.time));
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handler = (param: any) => {
      const time = param.time as number | undefined;

      // Update store for IndicatorPane sync
      useChartStore.getState().setCrosshair(null, time ?? null);

      if (!time) {
        // Mouse left chart - show latest bar
        const chartData = managerRef.current?.getData() ?? data;
        if (chartData.length > 0) {
          const lastBar = chartData[chartData.length - 1];
          setLegendBar(lastBar);
          setOverlayEntries(buildOverlayEntries(indicators, indicatorDataRef.current, lastBar.time));
        }
        return;
      }

      // Find bar at crosshair time
      const chartData = managerRef.current?.getData() ?? data;
      const bar = chartData.find((d: OHLCV) => d.time === time);
      if (bar) setLegendBar(bar);
      setOverlayEntries(buildOverlayEntries(indicators, indicatorDataRef.current, time));
    };

    chart.subscribeCrosshairMove(handler);
    return () => chart.unsubscribeCrosshairMove(handler);
  }, [data, indicators]);

  // Right-click to show tooltip, click/Escape to dismiss
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      const manager = managerRef.current;
      if (!manager) return;
      const chart = manager.getChart();
      const series = manager.getMainSeries();
      if (!chart || !series) return;

      const time = chart.timeScale().coordinateToTime(e.offsetX) as number | null;
      if (!time) return;

      const chartData = manager.getData();
      const bar = chartData.find((d: OHLCV) => d.time === time);
      if (!bar) return;

      setTooltipBar(bar);
      setTooltipOverlays(buildOverlayEntries(indicators, indicatorDataRef.current, time));
      setTooltipPos({ x: e.offsetX, y: e.offsetY });
    };

    const onDismiss = () => {
      setTooltipPos(null);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTooltipPos(null);
    };

    container.addEventListener('contextmenu', onContextMenu);
    container.addEventListener('mousedown', onDismiss);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      container.removeEventListener('contextmenu', onContextMenu);
      container.removeEventListener('mousedown', onDismiss);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [indicators, data]);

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
      <ChartLegend symbol={activeSymbol} bar={legendBar} overlays={overlayEntries} />
      <ChartTooltip
        x={tooltipPos?.x ?? 0}
        y={tooltipPos?.y ?? 0}
        visible={tooltipPos !== null}
        bar={tooltipBar}
        overlays={tooltipOverlays}
        containerWidth={containerSize.w}
        containerHeight={containerSize.h}
      />
      <div ref={containerRef} className="h-full w-full" style={{ cursor: activeDrawingTool ? 'crosshair' : undefined }} />
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function addOverlaySeriesToChart(
  manager: ChartManager,
  chart: NonNullable<ReturnType<ChartManager['getChart']>>,
  ind: IndicatorConfig,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  calcData: any[],
) {
  switch (ind.type) {
    case 'SMA': {
      const series = chart.addSeries(LineSeries, { color: ind.color, lineWidth: 1 });
      series.setData(calcData.map((d) => ({ time: asTime(d.time), value: d.value })));
      manager.addOverlay(ind.id, series);
      break;
    }
    case 'EMA': {
      const series = chart.addSeries(LineSeries, { color: ind.color, lineWidth: 1 });
      series.setData(calcData.map((d) => ({ time: asTime(d.time), value: d.value })));
      manager.addOverlay(ind.id, series);
      break;
    }
    case 'BollingerBands': {
      const upper = chart.addSeries(LineSeries, { color: ind.color ?? '#7e57c2', lineWidth: 1 });
      upper.setData(calcData.map((d) => ({ time: asTime(d.time), value: d.upper })));
      manager.addOverlay(`${ind.id}_upper`, upper);

      const middle = chart.addSeries(LineSeries, { color: ind.color ?? '#7e57c2', lineWidth: 1, lineStyle: 2 });
      middle.setData(calcData.map((d) => ({ time: asTime(d.time), value: d.middle })));
      manager.addOverlay(`${ind.id}_middle`, middle);

      const lower = chart.addSeries(LineSeries, { color: ind.color ?? '#7e57c2', lineWidth: 1 });
      lower.setData(calcData.map((d) => ({ time: asTime(d.time), value: d.lower })));
      manager.addOverlay(`${ind.id}_lower`, lower);
      break;
    }
    case 'VWAP': {
      const series = chart.addSeries(LineSeries, { color: ind.color, lineWidth: 1 });
      series.setData(calcData.map((d) => ({ time: asTime(d.time), value: d.value })));
      manager.addOverlay(ind.id, series);
      break;
    }
    case 'Ichimoku': {
      const tenkan = chart.addSeries(LineSeries, { color: '#0496ff', lineWidth: 1 });
      tenkan.setData(
        calcData.filter((d) => d.tenkan !== null).map((d) => ({ time: asTime(d.time), value: d.tenkan! })),
      );
      manager.addOverlay(`${ind.id}_tenkan`, tenkan);

      const kijun = chart.addSeries(LineSeries, { color: '#991515', lineWidth: 1 });
      kijun.setData(
        calcData.filter((d) => d.kijun !== null).map((d) => ({ time: asTime(d.time), value: d.kijun! })),
      );
      manager.addOverlay(`${ind.id}_kijun`, kijun);

      const senkouA = chart.addSeries(LineSeries, { color: '#459915', lineWidth: 1 });
      senkouA.setData(
        calcData.filter((d) => d.senkouA !== null).map((d) => ({ time: asTime(d.time), value: d.senkouA! })),
      );
      manager.addOverlay(`${ind.id}_senkouA`, senkouA);

      const senkouB = chart.addSeries(LineSeries, { color: '#991515', lineWidth: 1, lineStyle: 2 });
      senkouB.setData(
        calcData.filter((d) => d.senkouB !== null).map((d) => ({ time: asTime(d.time), value: d.senkouB! })),
      );
      manager.addOverlay(`${ind.id}_senkouB`, senkouB);
      break;
    }
  }
}
