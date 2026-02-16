import type {
  ISeriesPrimitive,
  SeriesAttachedParameter,
  Time,
  SeriesType,
  IPrimitivePaneView,
  IPrimitivePaneRenderer,
  UTCTimestamp,
} from 'lightweight-charts';
import type { CanvasRenderingTarget2D } from 'fancy-canvas';
import type { FVGResult } from './fvg';

interface BoxCoords {
  x1: number;
  x2: number;
  y1: number;
  y2: number;
  type: 'bullish' | 'bearish';
  filled: boolean;
}

class FVGRenderer implements IPrimitivePaneRenderer {
  private _boxes: BoxCoords[];

  constructor(boxes: BoxCoords[]) {
    this._boxes = boxes;
  }

  draw(target: CanvasRenderingTarget2D) {
    target.useMediaCoordinateSpace(({ context: ctx }) => {
      for (const box of this._boxes) {
        const alpha = box.filled ? 0.06 : 0.15;
        const borderAlpha = box.filled ? 0.12 : 0.4;

        if (box.type === 'bullish') {
          ctx.fillStyle = `rgba(38, 166, 154, ${alpha})`;
          ctx.strokeStyle = `rgba(38, 166, 154, ${borderAlpha})`;
        } else {
          ctx.fillStyle = `rgba(239, 83, 80, ${alpha})`;
          ctx.strokeStyle = `rgba(239, 83, 80, ${borderAlpha})`;
        }

        const x = Math.min(box.x1, box.x2);
        const w = Math.abs(box.x2 - box.x1);
        const y = Math.min(box.y1, box.y2);
        const h = Math.abs(box.y2 - box.y1);

        ctx.fillRect(x, y, w, h);
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(x, y, w, h);
        ctx.setLineDash([]);

        // Label
        if (!box.filled) {
          ctx.font = '10px sans-serif';
          ctx.fillStyle = box.type === 'bullish'
            ? 'rgba(38, 166, 154, 0.8)'
            : 'rgba(239, 83, 80, 0.8)';
          const label = box.type === 'bullish' ? 'Bull FVG' : 'Bear FVG';
          ctx.fillText(label, x + 4, y + 12);
        }
      }
    });
  }
}

class FVGPaneView implements IPrimitivePaneView {
  private _boxes: BoxCoords[] = [];

  update(boxes: BoxCoords[]) {
    this._boxes = boxes;
  }

  renderer(): IPrimitivePaneRenderer | null {
    if (this._boxes.length === 0) return null;
    return new FVGRenderer(this._boxes);
  }
}

export class FVGPrimitive implements ISeriesPrimitive<Time> {
  private _gaps: FVGResult[];
  private _endTimes: Map<number, number>;
  private _paneView: FVGPaneView;
  private _attached: SeriesAttachedParameter<Time, SeriesType> | null = null;

  constructor(gaps: FVGResult[], endTimes: Map<number, number>) {
    this._gaps = gaps;
    this._endTimes = endTimes;
    this._paneView = new FVGPaneView();
  }

  attached(params: SeriesAttachedParameter<Time, SeriesType>) {
    this._attached = params;
    this.updateAllViews();
  }

  detached() {
    this._attached = null;
  }

  updateAllViews() {
    if (!this._attached || this._gaps.length === 0) {
      this._paneView.update([]);
      return;
    }

    const { chart, series } = this._attached;
    const timeScale = chart.timeScale();
    const boxes: BoxCoords[] = [];

    for (const gap of this._gaps) {
      const x1 = timeScale.timeToCoordinate(gap.time as UTCTimestamp);
      const endTime = this._endTimes.get(gap.time);
      const x2 = endTime !== undefined
        ? timeScale.timeToCoordinate(endTime as UTCTimestamp)
        : null;
      const y1 = series.priceToCoordinate(gap.top);
      const y2 = series.priceToCoordinate(gap.bottom);

      if (x1 === null || y1 === null || y2 === null) continue;

      let finalX2 = x2;
      if (finalX2 === null) {
        const visibleRange = timeScale.getVisibleLogicalRange();
        if (visibleRange) {
          finalX2 = timeScale.logicalToCoordinate(visibleRange.to);
        }
      }
      if (finalX2 === null) continue;

      boxes.push({
        x1,
        x2: finalX2,
        y1,
        y2,
        type: gap.type,
        filled: gap.filled,
      });
    }

    this._paneView.update(boxes);
  }

  paneViews() {
    return [this._paneView];
  }
}
