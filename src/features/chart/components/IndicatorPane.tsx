import { useEffect, useRef } from 'react';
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

export function IndicatorPane({ indicator, data }: IndicatorPaneProps) {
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

    // Render indicator data
    renderIndicator(chart, indicator, data);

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
  }, [indicator, data, theme]);

  return (
    <div
      className="border-t"
      style={{ borderColor: 'var(--border-color)', height: '120px', minHeight: '80px' }}
    >
      <div className="relative h-full">
        <div
          className="absolute left-2 top-1 z-10 text-xs font-medium"
          style={{ color: indicator.color }}
        >
          {indicator.type}
          <span style={{ color: 'var(--text-secondary)' }}>
            {' '}({Object.values(indicator.params).join(', ')})
          </span>
        </div>
        <div ref={containerRef} className="h-full w-full" />
      </div>
    </div>
  );
}

function renderIndicator(chart: IChartApi, indicator: IndicatorConfig, data: OHLCV[]) {
  switch (indicator.type) {
    case 'RSI': {
      const rsiData = calculateRSI(data, indicator.params.period);
      const series = chart.addSeries(LineSeries, {
        color: indicator.color,
        lineWidth: 1,
        priceFormat: { type: 'price', precision: 2, minMove: 0.01 },
      });
      series.setData(rsiData.map((d) => ({ time: asTime(d.time), value: d.value })));
      // Add reference lines
      series.createPriceLine({ price: 70, color: '#ef5350', lineWidth: 1, lineStyle: 2, axisLabelVisible: false });
      series.createPriceLine({ price: 30, color: '#26a69a', lineWidth: 1, lineStyle: 2, axisLabelVisible: false });
      break;
    }
    case 'MACD': {
      const macdData = calculateMACD(
        data,
        indicator.params.fast,
        indicator.params.slow,
        indicator.params.signal,
      );
      const macdLine = chart.addSeries(LineSeries, {
        color: '#2196f3',
        lineWidth: 1,
      });
      macdLine.setData(macdData.map((d) => ({ time: asTime(d.time), value: d.macd })));

      const signalLine = chart.addSeries(LineSeries, {
        color: '#ff9800',
        lineWidth: 1,
      });
      signalLine.setData(macdData.map((d) => ({ time: asTime(d.time), value: d.signal })));

      const histogram = chart.addSeries(HistogramSeries, {
        priceFormat: { type: 'price', precision: 4, minMove: 0.0001 },
      });
      histogram.setData(
        macdData.map((d) => ({
          time: asTime(d.time),
          value: d.histogram,
          color: d.histogram >= 0 ? 'rgba(38,166,154,0.6)' : 'rgba(239,83,80,0.6)',
        })),
      );
      break;
    }
    case 'Stochastic': {
      const stochData = calculateStochastic(
        data,
        indicator.params.k,
        indicator.params.d,
        indicator.params.smooth,
      );
      const kLine = chart.addSeries(LineSeries, { color: '#2196f3', lineWidth: 1 });
      kLine.setData(stochData.map((d) => ({ time: asTime(d.time), value: d.k })));

      const dLine = chart.addSeries(LineSeries, { color: '#ff9800', lineWidth: 1 });
      dLine.setData(stochData.map((d) => ({ time: asTime(d.time), value: d.d })));

      kLine.createPriceLine({ price: 80, color: '#ef5350', lineWidth: 1, lineStyle: 2, axisLabelVisible: false });
      kLine.createPriceLine({ price: 20, color: '#26a69a', lineWidth: 1, lineStyle: 2, axisLabelVisible: false });
      break;
    }
    case 'ATR': {
      const atrData = calculateATR(data, indicator.params.period);
      const series = chart.addSeries(LineSeries, {
        color: indicator.color,
        lineWidth: 1,
      });
      series.setData(atrData.map((d) => ({ time: asTime(d.time), value: d.value })));
      break;
    }
  }
}
