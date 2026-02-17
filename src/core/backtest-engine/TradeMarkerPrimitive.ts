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
import type { Trade } from './types';

interface MarkerCoord {
  x: number;
  y: number;
  type: 'entry' | 'exit';
  side: 'long' | 'short';
  highlighted: boolean;
  pnl?: number;
}

class TradeMarkerRenderer implements IPrimitivePaneRenderer {
  private _markers: MarkerCoord[];

  constructor(markers: MarkerCoord[]) {
    this._markers = markers;
  }

  draw(target: CanvasRenderingTarget2D) {
    target.useMediaCoordinateSpace(({ context: ctx }) => {
      for (const m of this._markers) {
        const size = m.highlighted ? 10 : 7;
        const alpha = m.highlighted ? 1 : 0.8;

        if (m.type === 'entry') {
          // Entry: upward triangle for long, downward triangle for short
          if (m.side === 'long') {
            this._drawTriangleUp(ctx, m.x, m.y, size, `rgba(38, 166, 154, ${alpha})`);
          } else {
            this._drawTriangleDown(ctx, m.x, m.y, size, `rgba(239, 83, 80, ${alpha})`);
          }
        } else {
          // Exit: square marker
          const color = m.pnl !== undefined && m.pnl >= 0
            ? `rgba(38, 166, 154, ${alpha})`
            : `rgba(239, 83, 80, ${alpha})`;
          this._drawSquare(ctx, m.x, m.y, size * 0.7, color);
        }

        // Highlighted marker gets a ring
        if (m.highlighted) {
          ctx.beginPath();
          ctx.arc(m.x, m.y, size + 4, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
    });
  }

  private _drawTriangleUp(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    color: string,
  ) {
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.lineTo(x - size, y + size * 0.6);
    ctx.lineTo(x + size, y + size * 0.6);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  private _drawTriangleDown(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    color: string,
  ) {
    ctx.beginPath();
    ctx.moveTo(x, y + size);
    ctx.lineTo(x - size, y - size * 0.6);
    ctx.lineTo(x + size, y - size * 0.6);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  private _drawSquare(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    color: string,
  ) {
    ctx.fillStyle = color;
    ctx.fillRect(x - size, y - size, size * 2, size * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - size, y - size, size * 2, size * 2);
  }
}

class TradeMarkerPaneView implements IPrimitivePaneView {
  private _markers: MarkerCoord[] = [];

  update(markers: MarkerCoord[]) {
    this._markers = markers;
  }

  renderer(): IPrimitivePaneRenderer | null {
    if (this._markers.length === 0) return null;
    return new TradeMarkerRenderer(this._markers);
  }
}

export class TradeMarkerPrimitive implements ISeriesPrimitive<Time> {
  private _trades: Trade[];
  private _highlightedId: number | null;
  private _paneView: TradeMarkerPaneView;
  private _attached: SeriesAttachedParameter<Time, SeriesType> | null = null;

  constructor(trades: Trade[], highlightedId: number | null = null) {
    this._trades = trades;
    this._highlightedId = highlightedId;
    this._paneView = new TradeMarkerPaneView();
  }

  attached(params: SeriesAttachedParameter<Time, SeriesType>) {
    this._attached = params;
    this.updateAllViews();
  }

  detached() {
    this._attached = null;
  }

  updateAllViews() {
    if (!this._attached || this._trades.length === 0) {
      this._paneView.update([]);
      return;
    }

    const { chart, series } = this._attached;
    const timeScale = chart.timeScale();
    const markers: MarkerCoord[] = [];

    for (const trade of this._trades) {
      const highlighted = trade.id === this._highlightedId;

      // Entry marker
      const entryX = timeScale.timeToCoordinate(trade.entryTime as UTCTimestamp);
      const entryY = series.priceToCoordinate(trade.entryPrice);
      if (entryX !== null && entryY !== null) {
        markers.push({
          x: entryX,
          y: entryY,
          type: 'entry',
          side: trade.side,
          highlighted,
        });
      }

      // Exit marker
      const exitX = timeScale.timeToCoordinate(trade.exitTime as UTCTimestamp);
      const exitY = series.priceToCoordinate(trade.exitPrice);
      if (exitX !== null && exitY !== null) {
        markers.push({
          x: exitX,
          y: exitY,
          type: 'exit',
          side: trade.side,
          highlighted,
          pnl: trade.pnl,
        });
      }
    }

    this._paneView.update(markers);
  }

  paneViews() {
    return [this._paneView];
  }
}
