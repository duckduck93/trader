import type { IChartApi, UTCTimestamp } from 'lightweight-charts';

export function renderVerticalLine(
  chart: IChartApi,
  time: number,
  _color: string,
) {
  // Use time scale markers for vertical lines
  const timeScale = chart.timeScale();
  const coordinate = timeScale.timeToCoordinate(time as UTCTimestamp);
  return coordinate;
}
