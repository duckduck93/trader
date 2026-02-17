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

interface TradeCoord {
  entryX: number;
  entryY: number;
  exitX: number;
  exitY: number;
  side: 'long' | 'short';
  pnl: number;
  pnlPercent: number;
  highlighted: boolean;
}

const COLOR_PROFIT = 'rgba(38, 166, 154';
const COLOR_LOSS = 'rgba(239, 83, 80';

class TradeMarkerRenderer implements IPrimitivePaneRenderer {
  private _markers: MarkerCoord[];
  private _trades: TradeCoord[];

  constructor(markers: MarkerCoord[], trades: TradeCoord[]) {
    this._markers = markers;
    this._trades = trades;
  }

  draw(target: CanvasRenderingTarget2D) {
    target.useMediaCoordinateSpace(({ context: ctx }) => {
      // Layer 1: Highlight band for selected trade
      for (const t of this._trades) {
        if (!t.highlighted) continue;
        this._drawHighlightBand(ctx, t);
      }

      // Layer 2: Connection lines between entry and exit
      for (const t of this._trades) {
        this._drawConnectionLine(ctx, t);
      }

      // Layer 3: Markers (entry/exit shapes)
      for (const m of this._markers) {
        const size = m.highlighted ? 10 : 7;
        const alpha = m.highlighted ? 1 : 0.8;

        if (m.type === 'entry') {
          if (m.side === 'long') {
            this._drawTriangleUp(ctx, m.x, m.y, size, `${COLOR_PROFIT}, ${alpha})`);
          } else {
            this._drawTriangleDown(ctx, m.x, m.y, size, `${COLOR_LOSS}, ${alpha})`);
          }
        } else {
          const color = m.pnl !== undefined && m.pnl >= 0
            ? `${COLOR_PROFIT}, ${alpha})`
            : `${COLOR_LOSS}, ${alpha})`;
          this._drawSquare(ctx, m.x, m.y, size * 0.7, color);
        }

        // Highlighted marker ring
        if (m.highlighted) {
          ctx.beginPath();
          ctx.arc(m.x, m.y, size + 4, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }

      // Layer 4: P&L labels near exit markers
      for (const t of this._trades) {
        this._drawPnlLabel(ctx, t);
      }
    });
  }

  private _drawHighlightBand(
    ctx: CanvasRenderingContext2D,
    t: TradeCoord,
  ) {
    const minX = Math.min(t.entryX, t.exitX);
    const maxX = Math.max(t.entryX, t.exitX);
    const width = Math.max(maxX - minX, 4);
    const color = t.pnl >= 0 ? COLOR_PROFIT : COLOR_LOSS;

    // Full-height vertical band
    ctx.fillStyle = `${color}, 0.08)`;
    ctx.fillRect(minX, 0, width, ctx.canvas.height);

    // Border lines at entry and exit
    ctx.strokeStyle = `${color}, 0.25)`;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(t.entryX, 0);
    ctx.lineTo(t.entryX, ctx.canvas.height);
    ctx.moveTo(t.exitX, 0);
    ctx.lineTo(t.exitX, ctx.canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  private _drawConnectionLine(
    ctx: CanvasRenderingContext2D,
    t: TradeCoord,
  ) {
    const color = t.pnl >= 0 ? COLOR_PROFIT : COLOR_LOSS;
    const alpha = t.highlighted ? 0.7 : 0.35;

    ctx.beginPath();
    ctx.moveTo(t.entryX, t.entryY);
    ctx.lineTo(t.exitX, t.exitY);
    ctx.strokeStyle = `${color}, ${alpha})`;
    ctx.lineWidth = t.highlighted ? 2 : 1.5;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  private _drawPnlLabel(
    ctx: CanvasRenderingContext2D,
    t: TradeCoord,
  ) {
    const sign = t.pnlPercent >= 0 ? '+' : '';
    const text = `${sign}${t.pnlPercent.toFixed(2)}%`;
    const color = t.pnl >= 0 ? COLOR_PROFIT : COLOR_LOSS;
    const alpha = t.highlighted ? 1 : 0.8;

    ctx.font = `${t.highlighted ? 'bold ' : ''}11px Inter, sans-serif`;
    const textWidth = ctx.measureText(text).width;
    const padding = 4;
    const labelH = 16;
    const labelW = textWidth + padding * 2;

    // Position: above exit marker for profit, below for loss
    const offsetY = t.pnl >= 0 ? -22 : 18;
    const labelX = t.exitX - labelW / 2;
    const labelY = t.exitY + offsetY;

    // Background pill
    ctx.fillStyle = `${color}, ${alpha * 0.15})`;
    ctx.beginPath();
    ctx.roundRect(labelX, labelY, labelW, labelH, 3);
    ctx.fill();

    // Border
    ctx.strokeStyle = `${color}, ${alpha * 0.4})`;
    ctx.lineWidth = 0.5;
    ctx.stroke();

    // Text
    ctx.fillStyle = `${color}, ${alpha})`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, t.exitX, labelY + labelH / 2);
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
  private _trades: TradeCoord[] = [];

  update(markers: MarkerCoord[], trades: TradeCoord[]) {
    this._markers = markers;
    this._trades = trades;
  }

  renderer(): IPrimitivePaneRenderer | null {
    if (this._markers.length === 0 && this._trades.length === 0) return null;
    return new TradeMarkerRenderer(this._markers, this._trades);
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

  /** Update highlighted trade without recreating the primitive */
  setHighlightedId(id: number | null) {
    this._highlightedId = id;
    this.updateAllViews();
    if (this._attached) {
      this._attached.requestUpdate();
    }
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
      this._paneView.update([], []);
      return;
    }

    const { chart, series } = this._attached;
    const timeScale = chart.timeScale();
    const markers: MarkerCoord[] = [];
    const tradeCoords: TradeCoord[] = [];

    for (const trade of this._trades) {
      const highlighted = trade.id === this._highlightedId;

      const entryX = timeScale.timeToCoordinate(trade.entryTime as UTCTimestamp);
      const entryY = series.priceToCoordinate(trade.entryPrice);
      const exitX = timeScale.timeToCoordinate(trade.exitTime as UTCTimestamp);
      const exitY = series.priceToCoordinate(trade.exitPrice);

      // Entry marker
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

      // Trade-level coord for connection line + P&L label
      if (entryX !== null && entryY !== null && exitX !== null && exitY !== null) {
        tradeCoords.push({
          entryX,
          entryY,
          exitX,
          exitY,
          side: trade.side,
          pnl: trade.pnl,
          pnlPercent: trade.pnlPercent,
          highlighted,
        });
      }
    }

    this._paneView.update(markers, tradeCoords);
  }

  paneViews() {
    return [this._paneView];
  }
}
