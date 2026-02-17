import { useEffect, useRef } from 'react';
import {
  createChart,
  LineSeries,
  HistogramSeries,
  type IChartApi,
  type ISeriesApi,
  type SeriesType,
  type UTCTimestamp,
  ColorType,
} from 'lightweight-charts';
import { useTheme } from '@/app/providers/ThemeProvider';
import type { RSIResult } from '@/core/indicators/rsi';
import type { MACDResult } from '@/core/indicators/macd';

function asTime(t: number): UTCTimestamp {
  return t as UTCTimestamp;
}

interface SimulationIndicatorPaneProps {
  type: 'RSI' | 'MACD';
  rsiData?: RSIResult[];
  rsiOverbought?: number;
  rsiOversold?: number;
  macdData?: MACDResult[];
  cutoffTime: number;
}

export function SimulationIndicatorPane({
  type,
  rsiData,
  rsiOverbought = 70,
  rsiOversold = 30,
  macdData,
  cutoffTime,
}: SimulationIndicatorPaneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRefs = useRef<ISeriesApi<SeriesType>[]>([]);
  const { theme } = useTheme();

  // Create chart once
  useEffect(() => {
    if (!containerRef.current) return;

    const isDark = theme === 'dark';
    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: isDark ? '#131722' : '#ffffff' },
        textColor: isDark ? '#d1d4dc' : '#131722',
        fontFamily: "'Inter', sans-serif",
        fontSize: 10,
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
        timeVisible: true,
        visible: false,
      },
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight,
      crosshair: { mode: 0 },
    });

    chartRef.current = chart;
    const series: ISeriesApi<SeriesType>[] = [];

    if (type === 'RSI') {
      const rsiLine = chart.addSeries(LineSeries, {
        color: '#ab47bc',
        lineWidth: 1,
        priceFormat: { type: 'price', precision: 2, minMove: 0.01 },
      });
      rsiLine.createPriceLine({ price: rsiOverbought, color: '#ef5350', lineWidth: 1, lineStyle: 2, axisLabelVisible: false });
      rsiLine.createPriceLine({ price: rsiOversold, color: '#26a69a', lineWidth: 1, lineStyle: 2, axisLabelVisible: false });
      series.push(rsiLine);
    } else if (type === 'MACD') {
      const macdLine = chart.addSeries(LineSeries, { color: '#2196f3', lineWidth: 1 });
      const signalLine = chart.addSeries(LineSeries, { color: '#ff9800', lineWidth: 1 });
      const histogram = chart.addSeries(HistogramSeries, {
        priceFormat: { type: 'price', precision: 4, minMove: 0.0001 },
      });
      series.push(macdLine, signalLine, histogram);
    }

    seriesRefs.current = series;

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
      seriesRefs.current = [];
    };
  }, [theme, type, rsiOverbought, rsiOversold]);

  // Update data progressively based on cutoffTime
  useEffect(() => {
    if (seriesRefs.current.length === 0) return;

    if (type === 'RSI' && rsiData) {
      const sliced = rsiData.filter((d) => d.time <= cutoffTime);
      seriesRefs.current[0]?.setData(sliced.map((d) => ({ time: asTime(d.time), value: d.value })));
    } else if (type === 'MACD' && macdData) {
      const sliced = macdData.filter((d) => d.time <= cutoffTime);
      seriesRefs.current[0]?.setData(sliced.map((d) => ({ time: asTime(d.time), value: d.macd })));
      seriesRefs.current[1]?.setData(sliced.map((d) => ({ time: asTime(d.time), value: d.signal })));
      seriesRefs.current[2]?.setData(
        sliced.map((d) => ({
          time: asTime(d.time),
          value: d.histogram,
          color: d.histogram >= 0 ? 'rgba(38,166,154,0.6)' : 'rgba(239,83,80,0.6)',
        })),
      );
    }
  }, [type, rsiData, macdData, cutoffTime]);

  const label = type === 'RSI'
    ? `RSI (${rsiOverbought}/${rsiOversold})`
    : 'MACD';

  return (
    <div
      className="border-t"
      style={{ borderColor: 'var(--border-color)', height: '120px', minHeight: '80px' }}
    >
      <div className="relative h-full">
        <div
          className="absolute left-2 top-1 z-10 text-xs font-medium"
          style={{ color: type === 'RSI' ? '#ab47bc' : '#2196f3' }}
        >
          {label}
        </div>
        <div ref={containerRef} className="h-full w-full" />
      </div>
    </div>
  );
}
