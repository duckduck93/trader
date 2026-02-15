import type { DrawingPoint } from '@/shared/types/market';
import type { ISeriesApi, IPriceLine, SeriesType } from 'lightweight-charts';

const FIB_LEVELS = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
const FIB_COLORS = ['#787b86', '#f44336', '#ff9800', '#4caf50', '#2196f3', '#9c27b0', '#787b86'];

export function renderFibonacci(
  series: ISeriesApi<SeriesType>,
  points: DrawingPoint[],
  _color: string,
): IPriceLine[] {
  if (points.length < 2) return [];

  const high = Math.max(points[0].price, points[1].price);
  const low = Math.min(points[0].price, points[1].price);
  const range = high - low;

  return FIB_LEVELS.map((level, i) => {
    const price = high - range * level;
    return series.createPriceLine({
      price,
      color: FIB_COLORS[i],
      lineWidth: 1,
      lineStyle: 2,
      axisLabelVisible: true,
      title: `${(level * 100).toFixed(1)}%`,
    });
  });
}
