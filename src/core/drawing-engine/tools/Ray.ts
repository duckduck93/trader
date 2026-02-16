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
import type { DrawingPoint } from '@/shared/types/market';

interface RayCoords {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

class RayRenderer implements IPrimitivePaneRenderer {
  private _coords: RayCoords;
  private _color: string;
  private _lineWidth: number;

  constructor(coords: RayCoords, color: string, lineWidth: number) {
    this._coords = coords;
    this._color = color;
    this._lineWidth = lineWidth;
  }

  draw(target: CanvasRenderingTarget2D) {
    target.useMediaCoordinateSpace(({ context: ctx, mediaSize }) => {
      const { x1, y1, x2, y2 } = this._coords;

      // Calculate direction and extend to the right edge
      const dx = x2 - x1;
      const dy = y2 - y1;

      let endX: number;
      let endY: number;

      if (Math.abs(dx) < 0.001) {
        // Nearly vertical ray
        endX = x2;
        endY = dy > 0 ? mediaSize.height + 100 : -100;
      } else {
        // Extend to the right edge (plus margin)
        endX = mediaSize.width + 100;
        const slope = dy / dx;
        endY = y1 + slope * (endX - x1);
      }

      ctx.beginPath();
      ctx.strokeStyle = this._color;
      ctx.lineWidth = this._lineWidth;
      ctx.setLineDash([6, 3]);
      ctx.moveTo(x1, y1);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      ctx.setLineDash([]);
    });
  }
}

class RayPaneView implements IPrimitivePaneView {
  private _coords: RayCoords | null = null;
  private _color: string;
  private _lineWidth: number;

  constructor(color: string, lineWidth: number) {
    this._color = color;
    this._lineWidth = lineWidth;
  }

  update(coords: RayCoords | null) {
    this._coords = coords;
  }

  renderer(): IPrimitivePaneRenderer | null {
    if (!this._coords) return null;
    return new RayRenderer(this._coords, this._color, this._lineWidth);
  }
}

export class RayPrimitive implements ISeriesPrimitive<Time> {
  private _points: DrawingPoint[];
  private _paneView: RayPaneView;
  private _attached: SeriesAttachedParameter<Time, SeriesType> | null = null;

  constructor(points: DrawingPoint[], color: string, lineWidth: number = 1) {
    this._points = points;
    this._paneView = new RayPaneView(color, lineWidth);
  }

  attached(params: SeriesAttachedParameter<Time, SeriesType>) {
    this._attached = params;
    this.updateAllViews();
  }

  detached() {
    this._attached = null;
  }

  updateAllViews() {
    if (!this._attached || this._points.length < 2) {
      this._paneView.update(null);
      return;
    }

    const { chart, series } = this._attached;
    const timeScale = chart.timeScale();
    const x1 = timeScale.timeToCoordinate(this._points[0].time as UTCTimestamp);
    const y1 = series.priceToCoordinate(this._points[0].price);
    const x2 = timeScale.timeToCoordinate(this._points[1].time as UTCTimestamp);
    const y2 = series.priceToCoordinate(this._points[1].price);

    if (x1 === null || y1 === null || x2 === null || y2 === null) {
      this._paneView.update(null);
      return;
    }

    this._paneView.update({ x1, y1, x2, y2 });
  }

  paneViews() {
    return [this._paneView];
  }
}
