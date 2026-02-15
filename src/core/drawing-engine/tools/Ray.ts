import type { DrawingPoint } from '@/shared/types/market';
import type { ISeriesApi, SeriesType } from 'lightweight-charts';

export function renderRay(
  series: ISeriesApi<SeriesType>,
  points: DrawingPoint[],
  color: string,
) {
  if (points.length < 2) return null;

  // Ray extends from point 1 through point 2 to infinity
  // Approximate with a price line at the end price
  return series.createPriceLine({
    price: points[1].price,
    color,
    lineWidth: 1,
    lineStyle: 2,
    axisLabelVisible: true,
    title: 'Ray',
  });
}
