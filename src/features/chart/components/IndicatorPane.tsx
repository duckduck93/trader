import { useEffect, useRef, useMemo } from 'react';
import {
  createChart,
  LineSeries,
  HistogramSeries,
  type IChartApi,
  type UTCTimestamp,
  ColorType,
} from 'lightweight-charts';
import type { IndicatorConfig, OHLCV } from '@/shared/types/market';
import { useTheme } from '@/app/providers/ThemeProvider';
import { useChartStore } from '@/shared/stores/chartStore';
import {
  calculateRSI,
  calculateMACD,
  calculateStochastic,
  calculateATR,
} from '@/core/indicators';

interface IndicatorPaneProps {
  indicator: IndicatorConfig;
  data: OHLCV[];
}

function asTime(t: number) {
  return t as UTCTimestamp;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function calculatePaneData(indicator: IndicatorConfig, data: OHLCV[]): any[] {
  switch (indicator.type) {
    case 'RSI': return calculateRSI(data, indicator.params.period);
    case 'MACD': return calculateMACD(data, indicator.params.fast, indicator.params.slow, indicator.params.signal);
    case 'Stochastic': return calculateStochastic(data, indicator.params.k, indicator.params.d, indicator.params.smooth);
    case 'ATR': return calculateATR(data, indicator.params.period);
    default: return [];
  }
}

function formatValue(value: number): string {
  if (Math.abs(value) >= 1000) return value.toFixed(2);
  if (Math.abs(value) >= 1) return value.toFixed(2);
  return value.toFixed(4);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function PaneValues({ indicator, entry }: { indicator: IndicatorConfig; entry: any }) {
  switch (indicator.type) {
    case 'RSI': {
      const color = entry.value > 70 ? '#ef5350' : entry.value < 30 ? '#26a69a' : 'var(--text-primary)';
      return <span style={{ color }}>{formatValue(entry.value)}</span>;
    }
    case 'MACD':
      return (
        <>
          <span>
            <span style={{ color: '#2196f3', opacity: 0.7 }}>MACD </span>
            <span style={{ color: '#2196f3' }}>{formatValue(entry.macd)}</span>
          </span>
          <span>
            <span style={{ color: '#ff9800', opacity: 0.7 }}>Signal </span>
            <span style={{ color: '#ff9800' }}>{formatValue(entry.signal)}</span>
          </span>
          <span>
            <span style={{ color: entry.histogram >= 0 ? '#26a69a' : '#ef5350', opacity: 0.7 }}>Hist </span>
            <span style={{ color: entry.histogram >= 0 ? '#26a69a' : '#ef5350' }}>{formatValue(entry.histogram)}</span>
          </span>
        </>
      );
    case 'Stochastic':
      return (
        <>
          <span>
            <span style={{ color: '#2196f3', opacity: 0.7 }}>%K </span>
            <span style={{ color: '#2196f3' }}>{formatValue(entry.k)}</span>
          </span>
          <span>
            <span style={{ color: '#ff9800', opacity: 0.7 }}>%D </span>
            <span style={{ color: '#ff9800' }}>{formatValue(entry.d)}</span>
          </span>
        </>
      );
    case 'ATR':
      return <span style={{ color: indicator.color }}>{formatValue(entry.value)}</span>;
    default:
      return null;
  }
}

export function IndicatorPane({ indicator, data }: IndicatorPaneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const { theme } = useTheme();
  const crosshairTime = useChartStore((s) => s.crosshairTime);

  // Pre-calculate indicator data
  const calcData = useMemo(
    () => calculatePaneData(indicator, data),
    [indicator, data],
  );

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

    // Render indicator series from pre-calculated data
    renderIndicatorSeries(chart, indicator, calcData);

    // Subscribe to crosshair for bidirectional sync with main chart
    const crosshairHandler = (param: { time?: unknown }) => {
      const time = param.time as number | undefined;
      if (time) {
        useChartStore.getState().setCrosshair(null, time);
      }
    };
    chart.subscribeCrosshairMove(crosshairHandler);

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
      chart.unsubscribeCrosshairMove(crosshairHandler);
      observer.disconnect();
      chart.remove();
      chartRef.current = null;
    };
  }, [indicator, data, theme, calcData]);

  // Look up current values at crosshair time (or latest bar)
  const lookupTime = crosshairTime ?? (data.length > 0 ? data[data.length - 1].time : null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const currentEntry = lookupTime != null ? calcData.find((d: any) => d.time === lookupTime) : null;

  return (
    <div
      className="border-t"
      style={{ borderColor: 'var(--border-color)', height: '120px', minHeight: '80px' }}
    >
      <div className="relative h-full">
        <div
          className="absolute left-2 top-1 z-10 flex items-center gap-2 flex-wrap pointer-events-none select-none"
          style={{ fontSize: '11px', lineHeight: '16px' }}
        >
          <span style={{ color: indicator.color }} className="font-medium">
            {indicator.type}
            <span style={{ color: 'var(--text-secondary)' }}>
              {' '}({Object.values(indicator.params).join(', ')})
            </span>
          </span>
          {currentEntry && <PaneValues indicator={indicator} entry={currentEntry} />}
        </div>
        <div ref={containerRef} className="h-full w-full" />
      </div>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function renderIndicatorSeries(chart: IChartApi, indicator: IndicatorConfig, calcData: any[]) {
  if (calcData.length === 0) return;

  switch (indicator.type) {
    case 'RSI': {
      const series = chart.addSeries(LineSeries, {
        color: indicator.color,
        lineWidth: 1,
        priceFormat: { type: 'price', precision: 2, minMove: 0.01 },
      });
      series.setData(calcData.map((d) => ({ time: asTime(d.time), value: d.value })));
      series.createPriceLine({ price: 70, color: '#ef5350', lineWidth: 1, lineStyle: 2, axisLabelVisible: false });
      series.createPriceLine({ price: 30, color: '#26a69a', lineWidth: 1, lineStyle: 2, axisLabelVisible: false });
      break;
    }
    case 'MACD': {
      const macdLine = chart.addSeries(LineSeries, {
        color: '#2196f3',
        lineWidth: 1,
      });
      macdLine.setData(calcData.map((d) => ({ time: asTime(d.time), value: d.macd })));

      const signalLine = chart.addSeries(LineSeries, {
        color: '#ff9800',
        lineWidth: 1,
      });
      signalLine.setData(calcData.map((d) => ({ time: asTime(d.time), value: d.signal })));

      const histogram = chart.addSeries(HistogramSeries, {
        priceFormat: { type: 'price', precision: 4, minMove: 0.0001 },
      });
      histogram.setData(
        calcData.map((d) => ({
          time: asTime(d.time),
          value: d.histogram,
          color: d.histogram >= 0 ? 'rgba(38,166,154,0.6)' : 'rgba(239,83,80,0.6)',
        })),
      );
      break;
    }
    case 'Stochastic': {
      const kLine = chart.addSeries(LineSeries, { color: '#2196f3', lineWidth: 1 });
      kLine.setData(calcData.map((d) => ({ time: asTime(d.time), value: d.k })));

      const dLine = chart.addSeries(LineSeries, { color: '#ff9800', lineWidth: 1 });
      dLine.setData(calcData.map((d) => ({ time: asTime(d.time), value: d.d })));

      kLine.createPriceLine({ price: 80, color: '#ef5350', lineWidth: 1, lineStyle: 2, axisLabelVisible: false });
      kLine.createPriceLine({ price: 20, color: '#26a69a', lineWidth: 1, lineStyle: 2, axisLabelVisible: false });
      break;
    }
    case 'ATR': {
      const series = chart.addSeries(LineSeries, {
        color: indicator.color,
        lineWidth: 1,
      });
      series.setData(calcData.map((d) => ({ time: asTime(d.time), value: d.value })));
      break;
    }
  }
}
