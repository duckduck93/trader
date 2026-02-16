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
import type { OrderBlockResult } from './orderBlock';

interface BoxCoords {
  x1: number;
  x2: number;
  y1: number;
  y2: number;
  type: 'bullish' | 'bearish';
  mitigated: boolean;
}

class OrderBlockRenderer implements IPrimitivePaneRenderer {
  private _boxes: BoxCoords[];

  constructor(boxes: BoxCoords[]) {
    this._boxes = boxes;
  }

  draw(target: CanvasRenderingTarget2D) {
    target.useMediaCoordinateSpace(({ context: ctx }) => {
      for (const box of this._boxes) {
        const alpha = box.mitigated ? 0.08 : 0.2;
        const borderAlpha = box.mitigated ? 0.15 : 0.5;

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
        ctx.strokeRect(x, y, w, h);

        // Label
        if (!box.mitigated) {
          ctx.font = '10px sans-serif';
          ctx.fillStyle = box.type === 'bullish'
            ? 'rgba(38, 166, 154, 0.8)'
            : 'rgba(239, 83, 80, 0.8)';
          const label = box.type === 'bullish' ? 'Bull OB' : 'Bear OB';
          ctx.fillText(label, x + 4, y + 12);
        }
      }
    });
  }
}

class OrderBlockPaneView implements IPrimitivePaneView {
  private _boxes: BoxCoords[] = [];

  update(boxes: BoxCoords[]) {
    this._boxes = boxes;
  }

  renderer(): IPrimitivePaneRenderer | null {
    if (this._boxes.length === 0) return null;
    return new OrderBlockRenderer(this._boxes);
  }
}

export class OrderBlockPrimitive implements ISeriesPrimitive<Time> {
  private _blocks: OrderBlockResult[];
  private _endTimes: Map<number, number>;
  private _paneView: OrderBlockPaneView;
  private _attached: SeriesAttachedParameter<Time, SeriesType> | null = null;

  constructor(blocks: OrderBlockResult[], endTimes: Map<number, number>) {
    this._blocks = blocks;
    this._endTimes = endTimes;
    this._paneView = new OrderBlockPaneView();
  }

  attached(params: SeriesAttachedParameter<Time, SeriesType>) {
    this._attached = params;
    this.updateAllViews();
  }

  detached() {
    this._attached = null;
  }

  updateAllViews() {
    if (!this._attached || this._blocks.length === 0) {
      this._paneView.update([]);
      return;
    }

    const { chart, series } = this._attached;
    const timeScale = chart.timeScale();
    const boxes: BoxCoords[] = [];

    for (const block of this._blocks) {
      const x1 = timeScale.timeToCoordinate(block.time as UTCTimestamp);
      const endTime = this._endTimes.get(block.time);
      const x2 = endTime !== undefined
        ? timeScale.timeToCoordinate(endTime as UTCTimestamp)
        : null;
      const y1 = series.priceToCoordinate(block.top);
      const y2 = series.priceToCoordinate(block.bottom);

      if (x1 === null || y1 === null || y2 === null) continue;

      // If no end time coordinate, extend to right edge of visible area
      const visibleRange = timeScale.getVisibleLogicalRange();
      let finalX2 = x2;
      if (finalX2 === null && visibleRange) {
        finalX2 = timeScale.logicalToCoordinate(visibleRange.to);
      }
      if (finalX2 === null) continue;

      boxes.push({
        x1,
        x2: finalX2,
        y1,
        y2,
        type: block.type,
        mitigated: block.mitigated,
      });
    }

    this._paneView.update(boxes);
  }

  paneViews() {
    return [this._paneView];
  }
}
