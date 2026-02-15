import type { ISeriesApi, SeriesType } from 'lightweight-charts';

export function renderHorizontalLine(
  series: ISeriesApi<SeriesType>,
  price: number,
  color: string,
) {
  return series.createPriceLine({
    price,
    color,
    lineWidth: 1,
    lineStyle: 0,
    axisLabelVisible: true,
    title: `${price.toFixed(2)}`,
  });
}
