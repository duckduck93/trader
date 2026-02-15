import { useEffect, type RefObject } from 'react';
import type { IChartApi } from 'lightweight-charts';

export function useChartResize(
  containerRef: RefObject<HTMLElement | null>,
  chart: IChartApi | null,
) {
  useEffect(() => {
    if (!containerRef.current || !chart) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        chart.applyOptions({ width, height });
      }
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [containerRef, chart]);
}
