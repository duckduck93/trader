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

class VerticalLineRenderer implements IPrimitivePaneRenderer {
  private _x: number;
  private _color: string;
  private _lineWidth: number;

  constructor(x: number, color: string, lineWidth: number) {
    this._x = x;
    this._color = color;
    this._lineWidth = lineWidth;
  }

  draw(target: CanvasRenderingTarget2D) {
    target.useMediaCoordinateSpace(({ context: ctx, mediaSize }) => {
      ctx.beginPath();
      ctx.strokeStyle = this._color;
      ctx.lineWidth = this._lineWidth;
      ctx.moveTo(this._x, 0);
      ctx.lineTo(this._x, mediaSize.height);
      ctx.stroke();
    });
  }
}

class VerticalLinePaneView implements IPrimitivePaneView {
  private _x: number | null = null;
  private _color: string;
  private _lineWidth: number;

  constructor(color: string, lineWidth: number) {
    this._color = color;
    this._lineWidth = lineWidth;
  }

  update(x: number | null) {
    this._x = x;
  }

  renderer(): IPrimitivePaneRenderer | null {
    if (this._x === null) return null;
    return new VerticalLineRenderer(this._x, this._color, this._lineWidth);
  }
}

export class VerticalLinePrimitive implements ISeriesPrimitive<Time> {
  private _time: number;
  private _paneView: VerticalLinePaneView;
  private _attached: SeriesAttachedParameter<Time, SeriesType> | null = null;

  constructor(time: number, color: string, lineWidth: number = 1) {
    this._time = time;
    this._paneView = new VerticalLinePaneView(color, lineWidth);
  }

  attached(params: SeriesAttachedParameter<Time, SeriesType>) {
    this._attached = params;
    this.updateAllViews();
  }

  detached() {
    this._attached = null;
  }

  updateAllViews() {
    if (!this._attached) {
      this._paneView.update(null);
      return;
    }

    const { chart } = this._attached;
    const x = chart.timeScale().timeToCoordinate(this._time as UTCTimestamp);
    this._paneView.update(x);
  }

  paneViews() {
    return [this._paneView];
  }
}
