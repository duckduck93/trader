import { useEffect, useRef, useMemo } from 'react';
import {
  createChart,
  LineSeries,
  AreaSeries,
  HistogramSeries,
  type IChartApi,
  type UTCTimestamp,
  ColorType,
} from 'lightweight-charts';
import { useTheme } from '@/app/providers/ThemeProvider';
import { useI18n } from '@/shared/i18n';
import type { Trade, EquityPoint, BacktestConfig } from '@/core/backtest-engine/types';

interface PerformanceChartsTabProps {
  trades: Trade[];
  equityCurve: EquityPoint[];
  config: BacktestConfig;
}

export function PerformanceChartsTab({ trades, equityCurve, config }: PerformanceChartsTabProps) {
  const { t } = useI18n();

  // Downsample equity curve if >500 points
  const sampledEquity = useMemo(() => {
    if (equityCurve.length <= 500) return equityCurve;
    const step = Math.ceil(equityCurve.length / 500);
    return equityCurve.filter((_, i) => i % step === 0 || i === equityCurve.length - 1);
  }, [equityCurve]);

  // Cumulative P&L by trade number (use sequential index as time)
  const cumulativePnl = useMemo(() => {
    let sum = 0;
    return trades.map((trade, i) => {
      sum += trade.pnl;
      return { index: i + 1, value: sum };
    });
  }, [trades]);

  // P&L distribution histogram (bucket trades into ~20 bins)
  const pnlDistribution = useMemo(() => {
    if (trades.length === 0) return [];
    const pnls = trades.map((t) => t.pnl);
    const min = Math.min(...pnls);
    const max = Math.max(...pnls);
    if (min === max) return [{ bucket: 0, count: trades.length, isProfit: min >= 0 }];
    const binCount = Math.min(20, trades.length);
    const binWidth = (max - min) / binCount;
    const bins: { bucket: number; count: number; isProfit: boolean }[] = [];
    for (let i = 0; i < binCount; i++) {
      const bucketMid = min + binWidth * (i + 0.5);
      bins.push({ bucket: i + 1, count: 0, isProfit: bucketMid >= 0 });
    }
    for (const pnl of pnls) {
      let idx = Math.floor((pnl - min) / binWidth);
      if (idx >= binCount) idx = binCount - 1;
      bins[idx].count++;
    }
    return bins;
  }, [trades]);

  return (
    <div className="grid grid-cols-2 grid-rows-2 gap-2 p-2 h-full">
      <MiniChart
        label={t('performance.equityCurve')}
        type="equity"
        equityData={sampledEquity}
        initialCapital={config.initialCapital}
      />
      <MiniChart
        label={t('performance.drawdown')}
        type="drawdown"
        equityData={sampledEquity}
      />
      <MiniChart
        label={t('performance.pnlDistribution')}
        type="histogram"
        histogramData={pnlDistribution}
      />
      <MiniChart
        label={t('performance.cumulativePnl')}
        type="cumulative"
        cumulativeData={cumulativePnl}
      />
    </div>
  );
}

interface MiniChartProps {
  label: string;
  type: 'equity' | 'drawdown' | 'histogram' | 'cumulative';
  equityData?: EquityPoint[];
  initialCapital?: number;
  histogramData?: { bucket: number; count: number; isProfit: boolean }[];
  cumulativeData?: { index: number; value: number }[];
}

function MiniChart({ label, type, equityData, initialCapital, histogramData, cumulativeData }: MiniChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    if (!containerRef.current) return;

    const isDark = theme === 'dark';
    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: isDark ? '#131722' : '#ffffff' },
        textColor: isDark ? '#d1d4dc' : '#131722',
        fontFamily: "'Inter', sans-serif",
        fontSize: 9,
      },
      grid: {
        vertLines: { color: isDark ? '#1e222d' : '#f0f3fa' },
        horzLines: { color: isDark ? '#1e222d' : '#f0f3fa' },
      },
      rightPriceScale: {
        borderColor: isDark ? '#363a45' : '#d6d8e0',
      },
      timeScale: {
        borderColor: isDark ? '#363a45' : '#d6d8e0',
        visible: type === 'equity' || type === 'drawdown',
        timeVisible: true,
        secondsVisible: false,
      },
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight,
      crosshair: { mode: 0 },
      handleScroll: false,
      handleScale: false,
    });

    chartRef.current = chart;

    if (type === 'equity' && equityData && equityData.length > 0) {
      const series = chart.addSeries(LineSeries, {
        color: '#2196f3',
        lineWidth: 1,
        lastValueVisible: false,
        priceLineVisible: false,
      });
      series.setData(
        equityData.map((p) => ({ time: p.time as UTCTimestamp, value: p.equity })),
      );
      if (initialCapital !== undefined) {
        series.createPriceLine({
          price: initialCapital,
          color: isDark ? '#555' : '#ccc',
          lineWidth: 1,
          lineStyle: 2,
          axisLabelVisible: false,
        });
      }
    } else if (type === 'drawdown' && equityData && equityData.length > 0) {
      const series = chart.addSeries(AreaSeries, {
        topColor: 'rgba(239,83,80,0.01)',
        bottomColor: 'rgba(239,83,80,0.3)',
        lineColor: '#ef5350',
        lineWidth: 1,
        lastValueVisible: false,
        priceLineVisible: false,
        invertFilledArea: true,
      });
      series.setData(
        equityData.map((p) => ({ time: p.time as UTCTimestamp, value: -p.drawdownPercent })),
      );
    } else if (type === 'histogram' && histogramData && histogramData.length > 0) {
      const series = chart.addSeries(HistogramSeries, {
        priceFormat: { type: 'price', precision: 0, minMove: 1 },
      });
      series.setData(
        histogramData.map((d) => ({
          time: d.bucket as UTCTimestamp,
          value: d.count,
          color: d.isProfit ? 'rgba(38,166,154,0.7)' : 'rgba(239,83,80,0.7)',
        })),
      );
    } else if (type === 'cumulative' && cumulativeData && cumulativeData.length > 0) {
      const series = chart.addSeries(LineSeries, {
        color: '#26a69a',
        lineWidth: 1,
        lastValueVisible: false,
        priceLineVisible: false,
      });
      series.setData(
        cumulativeData.map((d) => ({ time: d.index as UTCTimestamp, value: d.value })),
      );
      series.createPriceLine({
        price: 0,
        color: isDark ? '#555' : '#ccc',
        lineWidth: 1,
        lineStyle: 2,
        axisLabelVisible: false,
      });
    }

    chart.timeScale().fitContent();

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        chart.applyOptions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      chart.remove();
      chartRef.current = null;
    };
  }, [theme, type, equityData, initialCapital, histogramData, cumulativeData]);

  return (
    <div className="relative rounded overflow-hidden" style={{ border: '1px solid var(--border-color)' }}>
      <div
        className="absolute left-1.5 top-0.5 z-10 text-[10px] font-medium"
        style={{ color: 'var(--text-secondary)' }}
      >
        {label}
      </div>
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
