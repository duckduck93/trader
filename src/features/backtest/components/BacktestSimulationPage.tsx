import { useRef, useCallback, useEffect, useState } from 'react';
import {
  createChart,
  CandlestickSeries,
  HistogramSeries,
  LineSeries,
  AreaSeries,
  BarSeries,
  type IChartApi,
  type ISeriesApi,
  type SeriesType,
  type UTCTimestamp,
  ColorType,
} from 'lightweight-charts';
import { useTheme } from '@/app/providers/ThemeProvider';
import { useSimulationStore } from '@/shared/stores/simulationStore';
import { useAppStore } from '@/shared/stores/appStore';
import { useChartStore } from '@/shared/stores/chartStore';
import { fetchKlinesRange } from '@/shared/api/binance';
import type { OHLCV, Timeframe } from '@/shared/types/market';
import { createStrategy } from '@/core/backtest-engine/strategies';
import { SimulationEngine } from '@/core/backtest-engine/SimulationEngine';
import { TradeMarkerPrimitive } from '@/core/backtest-engine/TradeMarkerPrimitive';
import { PositionLinePrimitive } from '@/core/backtest-engine/PositionLinePrimitive';
import type { Trade } from '@/core/backtest-engine/types';
import { OrderBlockPrimitive } from '@/core/indicators/OrderBlockPrimitive';
import { FVGPrimitive } from '@/core/indicators/FVGPrimitive';
import type { ISeriesPrimitive, Time } from 'lightweight-charts';
import { calculateStrategyIndicators, type PrecomputedIndicators } from '../utils/calculateStrategyIndicators';
import {
  calculateSMA,
  calculateEMA,
  calculateBollingerBands,
  calculateVWAP,
  calculateIchimoku,
  calculateOrderBlocks,
  calculateFVG,
} from '@/core/indicators';
import { SimulationConfig } from './SimulationConfig';
import { PlaybackControls } from './PlaybackControls';
import { ScorePanel } from './ScorePanel';
import { SimulationIndicatorPane } from './SimulationIndicatorPane';
import { SimulationStrategyPanel } from './SimulationStrategyPanel';
import { PerformancePanel } from './PerformancePanel';
import { IndicatorPane } from '@/features/chart/components/IndicatorPane';
import { ChartLegend, type OverlayLegendEntry } from '@/features/chart/components/ChartLegend';
import { ChartTooltip } from '@/features/chart/components/ChartTooltip';
import { computeOverlayData, buildOverlayEntries } from '@/features/chart/components/ChartContainer';

function asTime(t: number): UTCTimestamp {
  return t as UTCTimestamp;
}

const PANE_TYPES = ['RSI', 'MACD', 'Stochastic', 'ATR', 'Volume'];

function buildStrategyOverlayEntries(
  precomputed: PrecomputedIndicators | null,
  time: number,
): OverlayLegendEntry[] {
  if (!precomputed) return [];
  const entries: OverlayLegendEntry[] = [];

  switch (precomputed.type) {
    case 'SMA_CROSSOVER': {
      if (precomputed.smaFast) {
        const e = precomputed.smaFast.find((d) => d.time === time);
        if (e) entries.push({ label: 'SMA Fast', color: '#2196f3', values: [{ name: '', value: e.value }] });
      }
      if (precomputed.smaSlow) {
        const e = precomputed.smaSlow.find((d) => d.time === time);
        if (e) entries.push({ label: 'SMA Slow', color: '#ff9800', values: [{ name: '', value: e.value }] });
      }
      break;
    }
    case 'BOLLINGER_BOUNCE': {
      if (precomputed.bollinger) {
        const e = precomputed.bollinger.find((d) => d.time === time);
        if (e) {
          entries.push({
            label: 'BB',
            color: '#7e57c2',
            values: [
              { name: 'U', value: e.upper },
              { name: 'M', value: e.middle },
              { name: 'L', value: e.lower },
            ],
          });
        }
      }
      break;
    }
  }

  return entries;
}

export function BacktestSimulationPage() {
  const { theme } = useTheme();

  // App-level state (from Header controls)
  const { activeSymbol, timeframe, chartType } = useAppStore();
  const userIndicators = useChartStore((s) => s.indicators);

  const {
    status,
    speed,
    currentIndex,
    totalBars,
    strategyType,
    strategyParams,
    config,
    startDate,
    endDate,
    currentBar,
    currentSignal,
    currentPosition,
    currentEquity,
    trades,
    equityCurve,
    visibleData,
    setStatus,
    setSpeed,
    updateSimulationState,
    reset,
  } = useSimulationStore();

  // Refs
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const mainSeriesRef = useRef<ISeriesApi<SeriesType> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<SeriesType> | null>(null);
  const engineRef = useRef<SimulationEngine | null>(null);
  const intervalRef = useRef<number | null>(null);
  const tradeMarkerRef = useRef<TradeMarkerPrimitive | null>(null);
  const positionLineRef = useRef<PositionLinePrimitive | null>(null);

  // Strategy indicator refs
  const fullDataRef = useRef<OHLCV[]>([]);
  const precomputedRef = useRef<PrecomputedIndicators | null>(null);
  const overlaySeriesRef = useRef<Map<string, ISeriesApi<SeriesType>>>(new Map());
  const primitivesRef = useRef<ISeriesPrimitive<Time>[]>([]);

  // User indicator overlay refs (separate from strategy overlays)
  const userOverlaySeriesRef = useRef<Map<string, ISeriesApi<SeriesType>>>(new Map());
  const userPrimitivesRef = useRef<ISeriesPrimitive<Time>[]>([]);

  // Cutoff time for sub-pane progressive reveal
  const [lastVisibleTime, setLastVisibleTime] = useState<number>(0);

  // Legend + Tooltip state
  const [legendBar, setLegendBar] = useState<OHLCV | null>(null);
  const [legendOverlays, setLegendOverlays] = useState<OverlayLegendEntry[]>([]);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const [tooltipBar, setTooltipBar] = useState<OHLCV | null>(null);
  const [tooltipOverlays, setTooltipOverlays] = useState<OverlayLegendEntry[]>([]);
  const [containerSize, setContainerSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userIndicatorDataRef = useRef<Map<string, any[]>>(new Map());

  // Determine if we need a strategy sub-pane
  const hasSubPane = precomputedRef.current?.type === 'RSI_OVERBOUGHT_OVERSOLD'
    || precomputedRef.current?.type === 'MACD_CROSSOVER';

  // User pane indicators (RSI, MACD, Stochastic, ATR, Volume)
  const paneIndicators = userIndicators.filter(
    (ind) => PANE_TYPES.includes(ind.type) && ind.visible,
  );

  // Initialize chart
  useEffect(() => {
    if (!chartContainerRef.current) return;

    const isDark = theme === 'dark';
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: isDark ? '#131722' : '#ffffff' },
        textColor: isDark ? '#d1d4dc' : '#131722',
        fontFamily: "'Inter', sans-serif",
      },
      grid: {
        vertLines: { color: isDark ? '#1e222d' : '#f0f3fa' },
        horzLines: { color: isDark ? '#1e222d' : '#f0f3fa' },
      },
      crosshair: { mode: 0 },
      rightPriceScale: { borderColor: isDark ? '#363a45' : '#d6d8e0' },
      timeScale: {
        borderColor: isDark ? '#363a45' : '#d6d8e0',
        timeVisible: true,
        secondsVisible: false,
      },
      width: chartContainerRef.current.clientWidth,
      height: chartContainerRef.current.clientHeight,
    });

    chartRef.current = chart;

    // Create main series based on chartType
    const mainSeries = createMainSeries(chart, chartType);
    mainSeriesRef.current = mainSeries;

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    });
    chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });
    volumeSeriesRef.current = volumeSeries;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        chart.applyOptions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(chartContainerRef.current);

    return () => {
      observer.disconnect();
      chart.remove();
      chartRef.current = null;
      mainSeriesRef.current = null;
      volumeSeriesRef.current = null;
    };
  }, [theme, chartType]);

  // Create strategy overlay series when precomputed data and chart are ready
  useEffect(() => {
    const chart = chartRef.current;
    const precomputed = precomputedRef.current;
    if (!chart || !precomputed || !mainSeriesRef.current) return;

    // Clean up previous strategy overlay series
    for (const [, series] of overlaySeriesRef.current) {
      chart.removeSeries(series);
    }
    overlaySeriesRef.current.clear();

    // Clean up previous primitives
    for (const prim of primitivesRef.current) {
      mainSeriesRef.current.detachPrimitive(prim);
    }
    primitivesRef.current = [];

    switch (precomputed.type) {
      case 'SMA_CROSSOVER': {
        const fastSeries = chart.addSeries(LineSeries, {
          color: '#2196f3',
          lineWidth: 2,
          lastValueVisible: false,
          priceLineVisible: false,
        });
        const slowSeries = chart.addSeries(LineSeries, {
          color: '#ff9800',
          lineWidth: 2,
          lastValueVisible: false,
          priceLineVisible: false,
        });
        overlaySeriesRef.current.set('smaFast', fastSeries);
        overlaySeriesRef.current.set('smaSlow', slowSeries);
        break;
      }
      case 'BOLLINGER_BOUNCE': {
        const upperSeries = chart.addSeries(LineSeries, {
          color: '#7e57c2',
          lineWidth: 1,
          lastValueVisible: false,
          priceLineVisible: false,
        });
        const middleSeries = chart.addSeries(LineSeries, {
          color: '#7e57c2',
          lineWidth: 1,
          lineStyle: 2,
          lastValueVisible: false,
          priceLineVisible: false,
        });
        const lowerSeries = chart.addSeries(LineSeries, {
          color: '#7e57c2',
          lineWidth: 1,
          lastValueVisible: false,
          priceLineVisible: false,
        });
        overlaySeriesRef.current.set('bbUpper', upperSeries);
        overlaySeriesRef.current.set('bbMiddle', middleSeries);
        overlaySeriesRef.current.set('bbLower', lowerSeries);
        break;
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, theme, chartType]);

  // Update chart data when visibleData changes
  useEffect(() => {
    if (!mainSeriesRef.current || !volumeSeriesRef.current) return;

    const isOHLC = chartType === 'Candlestick' || chartType === 'Bar';

    if (isOHLC) {
      const ohlcData = visibleData.map((d) => ({
        time: asTime(d.time),
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close,
      }));
      mainSeriesRef.current.setData(ohlcData);
    } else {
      const lineData = visibleData.map((d) => ({
        time: asTime(d.time),
        value: d.close,
      }));
      mainSeriesRef.current.setData(lineData);
    }

    const volData = visibleData.map((d) => ({
      time: asTime(d.time),
      value: d.volume,
      color: d.close >= d.open ? 'rgba(38,166,154,0.3)' : 'rgba(239,83,80,0.3)',
    }));
    volumeSeriesRef.current.setData(volData);

    // Update trade markers
    if (mainSeriesRef.current && trades.length > 0) {
      if (tradeMarkerRef.current) {
        mainSeriesRef.current.detachPrimitive(tradeMarkerRef.current);
      }
      const marker = new TradeMarkerPrimitive(trades);
      mainSeriesRef.current.attachPrimitive(marker);
      tradeMarkerRef.current = marker;
    } else if (tradeMarkerRef.current && mainSeriesRef.current) {
      mainSeriesRef.current.detachPrimitive(tradeMarkerRef.current);
      tradeMarkerRef.current = null;
    }

    // Update position line (SL/TP)
    if (mainSeriesRef.current && currentPosition && visibleData.length > 0) {
      const lastBar = visibleData[visibleData.length - 1];
      const posData = {
        side: currentPosition.side,
        entryPrice: currentPosition.entryPrice,
        entryTime: currentPosition.entryTime,
        size: currentPosition.size,
        stopLoss: currentPosition.stopLoss,
        takeProfit: currentPosition.takeProfit,
        currentPrice: lastBar.close,
        equity: currentEquity,
      };

      if (!positionLineRef.current) {
        const prim = new PositionLinePrimitive(posData);
        mainSeriesRef.current.attachPrimitive(prim);
        positionLineRef.current = prim;
      } else {
        positionLineRef.current.setData(posData);
      }
    } else if (positionLineRef.current && mainSeriesRef.current) {
      positionLineRef.current.setData(null);
      mainSeriesRef.current.detachPrimitive(positionLineRef.current);
      positionLineRef.current = null;
    }

    // Update strategy indicator overlays progressively
    const precomputed = precomputedRef.current;
    if (!precomputed || visibleData.length === 0) return;

    const cutoffTime = visibleData[visibleData.length - 1].time;
    setLastVisibleTime(cutoffTime);

    switch (precomputed.type) {
      case 'SMA_CROSSOVER': {
        const fastSeries = overlaySeriesRef.current.get('smaFast');
        const slowSeries = overlaySeriesRef.current.get('smaSlow');
        if (fastSeries && precomputed.smaFast) {
          const sliced = precomputed.smaFast.filter((d) => d.time <= cutoffTime);
          fastSeries.setData(sliced.map((d) => ({ time: asTime(d.time), value: d.value })));
        }
        if (slowSeries && precomputed.smaSlow) {
          const sliced = precomputed.smaSlow.filter((d) => d.time <= cutoffTime);
          slowSeries.setData(sliced.map((d) => ({ time: asTime(d.time), value: d.value })));
        }
        break;
      }
      case 'BOLLINGER_BOUNCE': {
        const upperSeries = overlaySeriesRef.current.get('bbUpper');
        const middleSeries = overlaySeriesRef.current.get('bbMiddle');
        const lowerSeries = overlaySeriesRef.current.get('bbLower');
        if (precomputed.bollinger) {
          const sliced = precomputed.bollinger.filter((d) => d.time <= cutoffTime);
          upperSeries?.setData(sliced.map((d) => ({ time: asTime(d.time), value: d.upper })));
          middleSeries?.setData(sliced.map((d) => ({ time: asTime(d.time), value: d.middle })));
          lowerSeries?.setData(sliced.map((d) => ({ time: asTime(d.time), value: d.lower })));
        }
        break;
      }
      case 'DUCK_STRATEGY': {
        if (!mainSeriesRef.current) break;
        for (const prim of primitivesRef.current) {
          mainSeriesRef.current.detachPrimitive(prim);
        }
        primitivesRef.current = [];

        const visibleSlice = fullDataRef.current.filter((d) => d.time <= cutoffTime);

        if (precomputed.orderBlocks) {
          const visibleBlocks = precomputed.orderBlocks.filter((b) => b.time <= cutoffTime);
          const endTimes = new Map<number, number>();
          for (const block of visibleBlocks) {
            if (block.mitigated && block.mitigatedIndex < fullDataRef.current.length) {
              const mitTime = fullDataRef.current[block.mitigatedIndex].time;
              endTimes.set(block.time, mitTime <= cutoffTime ? mitTime : cutoffTime);
            } else {
              endTimes.set(block.time, visibleSlice.length > 0 ? visibleSlice[visibleSlice.length - 1].time : cutoffTime);
            }
          }
          const obPrim = new OrderBlockPrimitive(visibleBlocks, endTimes);
          mainSeriesRef.current.attachPrimitive(obPrim);
          primitivesRef.current.push(obPrim);
        }

        if (precomputed.fvgZones) {
          const visibleGaps = precomputed.fvgZones.filter((g) => g.time <= cutoffTime);
          const endTimes = new Map<number, number>();
          for (const gap of visibleGaps) {
            if (gap.filled && gap.filledIndex < fullDataRef.current.length) {
              const fillTime = fullDataRef.current[gap.filledIndex].time;
              endTimes.set(gap.time, fillTime <= cutoffTime ? fillTime : cutoffTime);
            } else {
              endTimes.set(gap.time, visibleSlice.length > 0 ? visibleSlice[visibleSlice.length - 1].time : cutoffTime);
            }
          }
          const fvgPrim = new FVGPrimitive(visibleGaps, endTimes);
          mainSeriesRef.current.attachPrimitive(fvgPrim);
          primitivesRef.current.push(fvgPrim);
        }
        break;
      }
    }
  }, [visibleData, trades, chartType, currentPosition, currentEquity]);

  // User overlay indicators (SMA, EMA, BB, VWAP, Ichimoku, OrderBlock, FVG)
  useEffect(() => {
    const chart = chartRef.current;
    const mainSeries = mainSeriesRef.current;
    if (!chart || !mainSeries || visibleData.length === 0) return;

    // Clean up previous user overlay series
    for (const [, series] of userOverlaySeriesRef.current) {
      chart.removeSeries(series);
    }
    userOverlaySeriesRef.current.clear();

    // Clean up previous user primitives
    for (const prim of userPrimitivesRef.current) {
      try { mainSeries.detachPrimitive(prim); } catch { /* series may have been recreated */ }
    }
    userPrimitivesRef.current = [];
    userIndicatorDataRef.current.clear();

    const overlayIndicators = userIndicators.filter(
      (ind) => ['SMA', 'EMA', 'BollingerBands', 'VWAP', 'Ichimoku', 'OrderBlock', 'FVG'].includes(ind.type) && ind.visible,
    );

    for (const ind of overlayIndicators) {
      if (ind.type === 'OrderBlock') {
        const blocks = calculateOrderBlocks(visibleData, ind.params.swingLength, ind.params.maxBlocks);
        const endTimes = new Map<number, number>();
        for (const block of blocks) {
          if (block.mitigated && block.mitigatedIndex < visibleData.length) {
            endTimes.set(block.time, visibleData[block.mitigatedIndex].time);
          } else {
            endTimes.set(block.time, visibleData[visibleData.length - 1].time);
          }
        }
        const prim = new OrderBlockPrimitive(blocks, endTimes);
        mainSeries.attachPrimitive(prim);
        userPrimitivesRef.current.push(prim);
      } else if (ind.type === 'FVG') {
        const gaps = calculateFVG(visibleData, ind.params.filterPercent, ind.params.maxGaps);
        const endTimes = new Map<number, number>();
        for (const gap of gaps) {
          if (gap.filled && gap.filledIndex < visibleData.length) {
            endTimes.set(gap.time, visibleData[gap.filledIndex].time);
          } else {
            endTimes.set(gap.time, visibleData[visibleData.length - 1].time);
          }
        }
        const prim = new FVGPrimitive(gaps, endTimes);
        mainSeries.attachPrimitive(prim);
        userPrimitivesRef.current.push(prim);
      } else {
        const calcData = computeOverlayData(ind, visibleData);
        if (calcData) {
          userIndicatorDataRef.current.set(ind.id, calcData);
        }
        addUserOverlay(chart, ind, visibleData, userOverlaySeriesRef.current);
      }
    }
  }, [userIndicators, visibleData, theme, chartType]);

  // Auto-scroll to latest bar
  useEffect(() => {
    if (!chartRef.current || visibleData.length === 0) return;
    chartRef.current.timeScale().scrollToPosition(2, false);
  }, [visibleData]);

  // Helper: build combined overlay entries (strategy + user indicators)
  const buildCombinedOverlays = useCallback((time: number) => {
    const stratEntries = buildStrategyOverlayEntries(precomputedRef.current, time);
    const userEntries = buildOverlayEntries(userIndicators, userIndicatorDataRef.current, time);
    return [...stratEntries, ...userEntries];
  }, [userIndicators]);

  // Track container size for tooltip positioning
  useEffect(() => {
    const container = chartContainerRef.current;
    if (!container) return;
    const obs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerSize({ w: entry.contentRect.width, h: entry.contentRect.height });
      }
    });
    obs.observe(container);
    setContainerSize({ w: container.clientWidth, h: container.clientHeight });
    return () => obs.disconnect();
  }, [theme, chartType]);

  // Crosshair move subscription for legend
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    // Initialize legend with latest bar
    if (visibleData.length > 0) {
      const lastBar = visibleData[visibleData.length - 1];
      setLegendBar(lastBar);
      setLegendOverlays(buildCombinedOverlays(lastBar.time));
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handler = (param: any) => {
      const time = param.time as number | undefined;

      // Sync with IndicatorPane
      useChartStore.getState().setCrosshair(null, time ?? null);

      if (!time) {
        if (visibleData.length > 0) {
          const lastBar = visibleData[visibleData.length - 1];
          setLegendBar(lastBar);
          setLegendOverlays(buildCombinedOverlays(lastBar.time));
        }
        return;
      }

      const bar = visibleData.find((d) => d.time === time);
      if (bar) setLegendBar(bar);
      setLegendOverlays(buildCombinedOverlays(time));
    };

    chart.subscribeCrosshairMove(handler);
    return () => chart.unsubscribeCrosshairMove(handler);
  }, [visibleData, userIndicators, buildCombinedOverlays]);

  // Right-click to show tooltip, click/Escape to dismiss
  useEffect(() => {
    const container = chartContainerRef.current;
    if (!container) return;

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      const chart = chartRef.current;
      if (!chart) return;

      const time = chart.timeScale().coordinateToTime(e.offsetX) as number | null;
      if (!time) return;

      const bar = visibleData.find((d) => d.time === time);
      if (!bar) return;

      setTooltipBar(bar);
      setTooltipOverlays(buildCombinedOverlays(time));
      setTooltipPos({ x: e.offsetX, y: e.offsetY });
    };

    const onDismiss = () => setTooltipPos(null);
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') setTooltipPos(null); };

    container.addEventListener('contextmenu', onContextMenu);
    container.addEventListener('mousedown', onDismiss);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      container.removeEventListener('contextmenu', onContextMenu);
      container.removeEventListener('mousedown', onDismiss);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [visibleData, buildCombinedOverlays]);

  // Load data and initialize simulation
  const handleLoadData = useCallback(async () => {
    if (!startDate || !endDate) return;

    setStatus('loading');
    reset();
    setStatus('loading');

    // Clear indicator state
    fullDataRef.current = [];
    precomputedRef.current = null;

    try {
      const startMs = new Date(startDate).getTime();
      const endMs = new Date(endDate + 'T23:59:59').getTime();

      if (startMs >= endMs) {
        setStatus('idle');
        return;
      }

      const data = await fetchKlinesRange(activeSymbol, timeframe as Timeframe, startMs, endMs);

      if (data.length === 0) {
        setStatus('idle');
        return;
      }

      const strategy = createStrategy(strategyType, strategyParams);
      const engine = new SimulationEngine(config);
      engine.init(strategy, data);
      engineRef.current = engine;

      // Pre-compute indicators for the full dataset
      fullDataRef.current = data;
      precomputedRef.current = calculateStrategyIndicators(strategyType, strategyParams, data);

      updateSimulationState({
        currentIndex: -1,
        totalBars: data.length,
        bar: null,
        signal: null,
        position: null,
        equity: config.initialCapital,
        trades: [],
        equityCurve: [],
        visibleData: [],
        isFinished: false,
      });

      setStatus('ready');
    } catch (err) {
      console.error('Failed to load simulation data:', err);
      setStatus('idle');
    }
  }, [startDate, endDate, activeSymbol, timeframe, strategyType, strategyParams, config, setStatus, reset, updateSimulationState]);

  // Step forward
  const handleStepForward = useCallback(() => {
    if (!engineRef.current) return;
    const state = engineRef.current.step();
    updateSimulationState(state);
    if (state.isFinished) {
      setStatus('finished');
    }
  }, [updateSimulationState, setStatus]);

  // Step back
  const handleStepBack = useCallback(() => {
    if (!engineRef.current) return;
    const state = engineRef.current.stepBack();
    updateSimulationState(state);
    setStatus('paused');
  }, [updateSimulationState, setStatus]);

  // Seek
  const handleSeek = useCallback((index: number) => {
    if (!engineRef.current) return;
    const state = engineRef.current.seekTo(index);
    updateSimulationState(state);
    if (state.isFinished) {
      setStatus('finished');
    } else {
      setStatus('paused');
    }
  }, [updateSimulationState, setStatus]);

  // Play
  const handlePlay = useCallback(() => {
    if (!engineRef.current) return;
    setStatus('playing');
  }, [setStatus]);

  // Pause
  const handlePause = useCallback(() => {
    setStatus('paused');
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, [setStatus]);

  // Reset simulation
  const handleReset = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (engineRef.current) {
      engineRef.current.seekTo(-1);
    }
    engineRef.current = null;

    // Clear trade markers
    if (tradeMarkerRef.current && mainSeriesRef.current) {
      mainSeriesRef.current.detachPrimitive(tradeMarkerRef.current);
      tradeMarkerRef.current = null;
    }

    // Clear position line
    if (positionLineRef.current && mainSeriesRef.current) {
      mainSeriesRef.current.detachPrimitive(positionLineRef.current);
      positionLineRef.current = null;
    }

    // Clear strategy overlay series
    const chart = chartRef.current;
    if (chart) {
      for (const [, series] of overlaySeriesRef.current) {
        chart.removeSeries(series);
      }
      for (const [, series] of userOverlaySeriesRef.current) {
        chart.removeSeries(series);
      }
    }
    overlaySeriesRef.current.clear();
    userOverlaySeriesRef.current.clear();

    // Clear primitives
    if (mainSeriesRef.current) {
      for (const prim of primitivesRef.current) {
        mainSeriesRef.current.detachPrimitive(prim);
      }
      for (const prim of userPrimitivesRef.current) {
        try { mainSeriesRef.current.detachPrimitive(prim); } catch { /* */ }
      }
    }
    primitivesRef.current = [];
    userPrimitivesRef.current = [];

    // Clear indicator data
    fullDataRef.current = [];
    precomputedRef.current = null;
    setLastVisibleTime(0);

    reset();
  }, [reset]);

  // Trade click → scroll chart to trade range
  const handleTradeClick = useCallback((trade: Trade) => {
    const chart = chartRef.current;
    if (!chart) return;
    const padding = (trade.exitTime - trade.entryTime) * 0.2;
    chart.timeScale().setVisibleRange({
      from: (trade.entryTime - padding) as UTCTimestamp,
      to: (trade.exitTime + padding) as UTCTimestamp,
    });
  }, []);

  // Playback loop
  useEffect(() => {
    if (status !== 'playing') {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const delay = Math.max(50, 500 / speed);
    intervalRef.current = window.setInterval(() => {
      if (!engineRef.current) return;
      const state = engineRef.current.step();
      updateSimulationState(state);
      if (state.isFinished) {
        setStatus('finished');
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }
    }, delay);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [status, speed, updateSimulationState, setStatus]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const canLoad = !!startDate && !!endDate && status !== 'loading';
  const precomputed = precomputedRef.current;

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* Left: Config panel */}
      <SimulationConfig onLoad={handleLoadData} canLoad={canLoad} isLoading={status === 'loading'} />

      {/* Center: Chart + Controls */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Playback Controls */}
        {(status !== 'idle' && status !== 'loading') && (
          <PlaybackControls
            status={status}
            speed={speed}
            currentIndex={currentIndex}
            totalBars={totalBars}
            onPlay={handlePlay}
            onPause={handlePause}
            onStepForward={handleStepForward}
            onStepBack={handleStepBack}
            onSeek={handleSeek}
            onSpeedChange={setSpeed}
            onReset={handleReset}
          />
        )}

        {/* Chart + Sub-panes */}
        <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
          <div className="relative flex-1 min-h-0">
            <ChartLegend symbol={activeSymbol} bar={legendBar} overlays={legendOverlays} />
            <ChartTooltip
              x={tooltipPos?.x ?? 0}
              y={tooltipPos?.y ?? 0}
              visible={tooltipPos !== null}
              bar={tooltipBar}
              overlays={tooltipOverlays}
              containerWidth={containerSize.w}
              containerHeight={containerSize.h}
            />
            <div ref={chartContainerRef} className="h-full w-full" />
          </div>
          {/* Strategy sub-pane (RSI/MACD from strategy) */}
          {hasSubPane && precomputed?.type === 'RSI_OVERBOUGHT_OVERSOLD' && (
            <SimulationIndicatorPane
              type="RSI"
              rsiData={precomputed.rsi}
              rsiOverbought={precomputed.rsiOverbought}
              rsiOversold={precomputed.rsiOversold}
              cutoffTime={lastVisibleTime}
            />
          )}
          {hasSubPane && precomputed?.type === 'MACD_CROSSOVER' && (
            <SimulationIndicatorPane
              type="MACD"
              macdData={precomputed.macd}
              cutoffTime={lastVisibleTime}
            />
          )}
          {/* User pane indicators */}
          {paneIndicators.map((ind) => (
            <IndicatorPane key={ind.id} indicator={ind} data={visibleData} />
          ))}
        </div>

        {/* Performance Panel */}
        {status !== 'idle' && status !== 'loading' && (
          <PerformancePanel
            trades={trades}
            equityCurve={equityCurve}
            config={config}
            onTradeClick={handleTradeClick}
          />
        )}
      </div>

      {/* Right: Strategy + Score */}
      <div
        className="flex flex-col h-full border-l overflow-y-auto"
        style={{ width: '260px', minWidth: '260px', borderColor: 'var(--border-color)', background: 'var(--bg-secondary)' }}
      >
        <SimulationStrategyPanel />
        {status !== 'idle' && (
          <ScorePanel
            currentBar={currentBar}
            currentSignal={currentSignal}
            currentPosition={currentPosition}
            currentEquity={currentEquity}
            initialCapital={config.initialCapital}
            trades={trades}
            currentIndex={currentIndex}
          />
        )}
      </div>
    </div>
  );
}

function createMainSeries(chart: IChartApi, chartType: string): ISeriesApi<SeriesType> {
  switch (chartType) {
    case 'Line':
      return chart.addSeries(LineSeries, {
        color: '#2196f3',
        lineWidth: 2,
      });
    case 'Area':
      return chart.addSeries(AreaSeries, {
        topColor: 'rgba(33, 150, 243, 0.56)',
        bottomColor: 'rgba(33, 150, 243, 0.04)',
        lineColor: '#2196f3',
        lineWidth: 2,
      });
    case 'Bar':
      return chart.addSeries(BarSeries, {
        upColor: '#26a69a',
        downColor: '#ef5350',
      });
    case 'Candlestick':
    default:
      return chart.addSeries(CandlestickSeries, {
        upColor: '#26a69a',
        downColor: '#ef5350',
        borderDownColor: '#ef5350',
        borderUpColor: '#26a69a',
        wickDownColor: '#ef5350',
        wickUpColor: '#26a69a',
      });
  }
}

function addUserOverlay(
  chart: IChartApi,
  ind: { id: string; type: string; params: Record<string, number>; color?: string },
  data: OHLCV[],
  seriesMap: Map<string, ISeriesApi<SeriesType>>,
) {
  switch (ind.type) {
    case 'SMA': {
      const smaData = calculateSMA(data, ind.params.period);
      const series = chart.addSeries(LineSeries, { color: ind.color, lineWidth: 1, lastValueVisible: false, priceLineVisible: false });
      series.setData(smaData.map((d) => ({ time: asTime(d.time), value: d.value })));
      seriesMap.set(ind.id, series);
      break;
    }
    case 'EMA': {
      const emaData = calculateEMA(data, ind.params.period);
      const series = chart.addSeries(LineSeries, { color: ind.color, lineWidth: 1, lastValueVisible: false, priceLineVisible: false });
      series.setData(emaData.map((d) => ({ time: asTime(d.time), value: d.value })));
      seriesMap.set(ind.id, series);
      break;
    }
    case 'BollingerBands': {
      const bbData = calculateBollingerBands(data, ind.params.period, ind.params.stdDev);
      const upper = chart.addSeries(LineSeries, { color: ind.color ?? '#7e57c2', lineWidth: 1, lastValueVisible: false, priceLineVisible: false });
      upper.setData(bbData.map((d) => ({ time: asTime(d.time), value: d.upper })));
      seriesMap.set(`${ind.id}_upper`, upper);

      const middle = chart.addSeries(LineSeries, { color: ind.color ?? '#7e57c2', lineWidth: 1, lineStyle: 2, lastValueVisible: false, priceLineVisible: false });
      middle.setData(bbData.map((d) => ({ time: asTime(d.time), value: d.middle })));
      seriesMap.set(`${ind.id}_middle`, middle);

      const lower = chart.addSeries(LineSeries, { color: ind.color ?? '#7e57c2', lineWidth: 1, lastValueVisible: false, priceLineVisible: false });
      lower.setData(bbData.map((d) => ({ time: asTime(d.time), value: d.lower })));
      seriesMap.set(`${ind.id}_lower`, lower);
      break;
    }
    case 'VWAP': {
      const vwapData = calculateVWAP(data);
      const series = chart.addSeries(LineSeries, { color: ind.color, lineWidth: 1, lastValueVisible: false, priceLineVisible: false });
      series.setData(vwapData.map((d) => ({ time: asTime(d.time), value: d.value })));
      seriesMap.set(ind.id, series);
      break;
    }
    case 'Ichimoku': {
      const ichData = calculateIchimoku(data, ind.params.tenkan, ind.params.kijun, ind.params.senkouB);
      const tenkan = chart.addSeries(LineSeries, { color: '#0496ff', lineWidth: 1, lastValueVisible: false, priceLineVisible: false });
      tenkan.setData(
        ichData.filter((d) => d.tenkan !== null).map((d) => ({ time: asTime(d.time), value: d.tenkan! })),
      );
      seriesMap.set(`${ind.id}_tenkan`, tenkan);

      const kijun = chart.addSeries(LineSeries, { color: '#991515', lineWidth: 1, lastValueVisible: false, priceLineVisible: false });
      kijun.setData(
        ichData.filter((d) => d.kijun !== null).map((d) => ({ time: asTime(d.time), value: d.kijun! })),
      );
      seriesMap.set(`${ind.id}_kijun`, kijun);

      const senkouA = chart.addSeries(LineSeries, { color: '#459915', lineWidth: 1, lastValueVisible: false, priceLineVisible: false });
      senkouA.setData(
        ichData.filter((d) => d.senkouA !== null).map((d) => ({ time: asTime(d.time), value: d.senkouA! })),
      );
      seriesMap.set(`${ind.id}_senkouA`, senkouA);

      const senkouB = chart.addSeries(LineSeries, { color: '#991515', lineWidth: 1, lineStyle: 2, lastValueVisible: false, priceLineVisible: false });
      senkouB.setData(
        ichData.filter((d) => d.senkouB !== null).map((d) => ({ time: asTime(d.time), value: d.senkouB! })),
      );
      seriesMap.set(`${ind.id}_senkouB`, senkouB);
      break;
    }
  }
}
