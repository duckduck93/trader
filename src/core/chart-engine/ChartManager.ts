import {
  createChart,
  CandlestickSeries,
  LineSeries,
  AreaSeries,
  BarSeries,
  HistogramSeries,
  type IChartApi,
  type ISeriesApi,
  type SeriesType,
  type UTCTimestamp,
  ColorType,
} from 'lightweight-charts';
import type { ChartType, OHLCV } from '@/shared/types/market';

interface ThemeColors {
  bg: string;
  text: string;
  grid: string;
  border: string;
  up: string;
  down: string;
}

const DARK_THEME: ThemeColors = {
  bg: '#131722',
  text: '#d1d4dc',
  grid: '#1e222d',
  border: '#363a45',
  up: '#26a69a',
  down: '#ef5350',
};

const LIGHT_THEME: ThemeColors = {
  bg: '#ffffff',
  text: '#131722',
  grid: '#f0f3fa',
  border: '#d6d8e0',
  up: '#26a69a',
  down: '#ef5350',
};

function asTime(t: number): UTCTimestamp {
  return t as UTCTimestamp;
}

export class ChartManager {
  private chart: IChartApi | null = null;
  private mainSeries: ISeriesApi<SeriesType> | null = null;
  private volumeSeries: ISeriesApi<SeriesType> | null = null;
  private container: HTMLElement | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private currentType: ChartType = 'Candlestick';
  private currentData: OHLCV[] = [];
  private overlays = new Map<string, ISeriesApi<SeriesType>>();

  createChart(container: HTMLElement, theme: 'dark' | 'light' = 'dark') {
    this.container = container;
    const colors = theme === 'dark' ? DARK_THEME : LIGHT_THEME;

    this.chart = createChart(container, {
      layout: {
        background: { type: ColorType.Solid, color: colors.bg },
        textColor: colors.text,
        fontFamily: "'Inter', sans-serif",
      },
      grid: {
        vertLines: { color: colors.grid },
        horzLines: { color: colors.grid },
      },
      crosshair: {
        mode: 0,
      },
      rightPriceScale: {
        borderColor: colors.border,
      },
      timeScale: {
        borderColor: colors.border,
        timeVisible: true,
        secondsVisible: false,
      },
      width: container.clientWidth,
      height: container.clientHeight,
    });

    this.setupMainSeries(colors);
    this.setupVolumeSeries();
    this.setupResize();

    return this.chart;
  }

  private setupMainSeries(colors: ThemeColors) {
    if (!this.chart) return;

    switch (this.currentType) {
      case 'Candlestick':
        this.mainSeries = this.chart.addSeries(CandlestickSeries, {
          upColor: colors.up,
          downColor: colors.down,
          borderDownColor: colors.down,
          borderUpColor: colors.up,
          wickDownColor: colors.down,
          wickUpColor: colors.up,
        });
        break;
      case 'Line':
        this.mainSeries = this.chart.addSeries(LineSeries, {
          color: '#2962ff',
          lineWidth: 2,
        });
        break;
      case 'Area':
        this.mainSeries = this.chart.addSeries(AreaSeries, {
          lineColor: '#2962ff',
          topColor: 'rgba(41, 98, 255, 0.4)',
          bottomColor: 'rgba(41, 98, 255, 0.0)',
          lineWidth: 2,
        });
        break;
      case 'Bar':
        this.mainSeries = this.chart.addSeries(BarSeries, {
          upColor: colors.up,
          downColor: colors.down,
        });
        break;
    }
  }

  private setupVolumeSeries() {
    if (!this.chart) return;

    this.volumeSeries = this.chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    });

    this.chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });
  }

  private setupResize() {
    if (!this.container || !this.chart) return;

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        this.chart?.applyOptions({ width, height });
      }
    });
    this.resizeObserver.observe(this.container);
  }

  private toLineData(data: OHLCV[]) {
    return data.map((d) => ({ time: asTime(d.time), value: d.close }));
  }

  private toOHLCData(data: OHLCV[]) {
    return data.map((d) => ({
      time: asTime(d.time),
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close,
    }));
  }

  private toVolumeData(data: OHLCV[]) {
    return data.map((d) => ({
      time: asTime(d.time),
      value: d.volume,
      color: d.close >= d.open ? 'rgba(38,166,154,0.3)' : 'rgba(239,83,80,0.3)',
    }));
  }

  setData(data: OHLCV[]) {
    this.currentData = data;
    if (!this.mainSeries || !this.volumeSeries) return;

    if (this.currentType === 'Line' || this.currentType === 'Area') {
      this.mainSeries.setData(this.toLineData(data));
    } else {
      this.mainSeries.setData(this.toOHLCData(data));
    }

    this.volumeSeries.setData(this.toVolumeData(data));
  }

  prependData(older: OHLCV[]): OHLCV[] {
    if (older.length === 0) return this.currentData;

    // Filter out any bars that already exist (avoid duplicates by time)
    const oldestTime = this.currentData.length > 0 ? this.currentData[0].time : Infinity;
    const newBars = older.filter((bar) => bar.time < oldestTime);
    if (newBars.length === 0) return this.currentData;

    this.currentData = [...newBars, ...this.currentData];

    // Re-set all series data (lightweight-charts requires sorted, complete dataset)
    if (!this.mainSeries || !this.volumeSeries) return this.currentData;

    if (this.currentType === 'Line' || this.currentType === 'Area') {
      this.mainSeries.setData(this.toLineData(this.currentData));
    } else {
      this.mainSeries.setData(this.toOHLCData(this.currentData));
    }
    this.volumeSeries.setData(this.toVolumeData(this.currentData));

    return this.currentData;
  }

  updateLastBar(bar: OHLCV) {
    if (!this.mainSeries || !this.volumeSeries) return;

    if (this.currentData.length > 0) {
      const lastIdx = this.currentData.length - 1;
      if (this.currentData[lastIdx].time === bar.time) {
        this.currentData[lastIdx] = bar;
      } else {
        this.currentData.push(bar);
      }
    }

    if (this.currentType === 'Line' || this.currentType === 'Area') {
      this.mainSeries.update({ time: asTime(bar.time), value: bar.close });
    } else {
      this.mainSeries.update({
        time: asTime(bar.time),
        open: bar.open,
        high: bar.high,
        low: bar.low,
        close: bar.close,
      });
    }

    this.volumeSeries.update({
      time: asTime(bar.time),
      value: bar.volume,
      color: bar.close >= bar.open ? 'rgba(38,166,154,0.3)' : 'rgba(239,83,80,0.3)',
    });
  }

  private reapplyData() {
    const series = this.mainSeries;
    if (!series || this.currentData.length === 0) return;
    if (this.currentType === 'Line' || this.currentType === 'Area') {
      series.setData(this.toLineData(this.currentData));
    } else {
      series.setData(this.toOHLCData(this.currentData));
    }
  }

  private recreateMainSeries(colors: ThemeColors) {
    if (!this.chart) return;
    if (this.mainSeries) {
      this.chart.removeSeries(this.mainSeries);
      this.mainSeries = null;
    }
    this.setupMainSeries(colors);
    this.reapplyData();
  }

  setSeriesType(type: ChartType, theme: 'dark' | 'light') {
    if (!this.chart || type === this.currentType) return;
    this.currentType = type;
    const colors = theme === 'dark' ? DARK_THEME : LIGHT_THEME;
    this.recreateMainSeries(colors);
  }

  applyTheme(theme: 'dark' | 'light') {
    if (!this.chart) return;
    const colors = theme === 'dark' ? DARK_THEME : LIGHT_THEME;

    this.chart.applyOptions({
      layout: {
        background: { type: ColorType.Solid, color: colors.bg },
        textColor: colors.text,
      },
      grid: {
        vertLines: { color: colors.grid },
        horzLines: { color: colors.grid },
      },
      rightPriceScale: { borderColor: colors.border },
      timeScale: { borderColor: colors.border },
    });

    this.recreateMainSeries(colors);
  }

  getChart(): IChartApi | null {
    return this.chart;
  }

  getMainSeries(): ISeriesApi<SeriesType> | null {
    return this.mainSeries;
  }

  getData(): OHLCV[] {
    return this.currentData;
  }

  addOverlay(id: string, series: ISeriesApi<SeriesType>) {
    this.overlays.set(id, series);
  }

  removeOverlay(id: string) {
    const series = this.overlays.get(id);
    if (series && this.chart) {
      this.chart.removeSeries(series);
      this.overlays.delete(id);
    }
  }

  getOverlays() {
    return this.overlays;
  }

  destroy() {
    this.resizeObserver?.disconnect();
    this.overlays.clear();
    this.chart?.remove();
    this.chart = null;
    this.mainSeries = null;
    this.volumeSeries = null;
    this.container = null;
    this.currentData = [];
  }
}
