import type { DrawingPoint } from '@/shared/types/market';
import type { ISeriesApi, IPriceLine, SeriesType } from 'lightweight-charts';

export function renderTrendLine(
  series: ISeriesApi<SeriesType>,
  points: DrawingPoint[],
  color: string,
): IPriceLine | null {
  if (points.length < 2) return null;

  return series.createPriceLine({
    price: points[1].price,
    color,
    lineWidth: 1,
    lineStyle: 0,
    axisLabelVisible: true,
    title: 'Trend',
  });
}
