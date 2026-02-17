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

export interface PositionLineData {
  side: 'long' | 'short';
  entryPrice: number;
  entryTime: number;
  size: number;
  stopLoss: number | null;   // SL price level
  takeProfit: number | null;  // TP price level
  currentPrice: number;
  equity: number;
}

interface LineCoords {
  entryY: number;
  slY: number | null;
  tpY: number | null;
  currentY: number;
  entryX: number;          // left edge (entry time)
  rightEdge: number;       // right edge of chart
  side: 'long' | 'short';
  entryPrice: number;
  slPrice: number | null;
  tpPrice: number | null;
  currentPrice: number;
  size: number;
  equity: number;
}

const COLOR_ENTRY = 'rgba(33, 150, 243';    // blue
const COLOR_TP = 'rgba(38, 166, 154';       // green
const COLOR_SL = 'rgba(239, 83, 80';        // red


class PositionLineRenderer implements IPrimitivePaneRenderer {
  private _coords: LineCoords | null;

  constructor(coords: LineCoords | null) {
    this._coords = coords;
  }

  draw(target: CanvasRenderingTarget2D) {
    if (!this._coords) return;

    target.useMediaCoordinateSpace(({ context: ctx }) => {
      const c = this._coords!;
      const chartWidth = ctx.canvas.width;

      // Determine left x: use entryX if visible, otherwise start from 0
      const leftX = Math.max(c.entryX, 0);
      const rightX = chartWidth;

      // ── Layer 1: Shaded zones ──
      // TP zone (entry → TP)
      if (c.tpY !== null) {
        const topY = Math.min(c.entryY, c.tpY);
        const bottomY = Math.max(c.entryY, c.tpY);
        ctx.fillStyle = `${COLOR_TP}, 0.06)`;
        ctx.fillRect(leftX, topY, rightX - leftX, bottomY - topY);
      }

      // SL zone (entry → SL)
      if (c.slY !== null) {
        const topY = Math.min(c.entryY, c.slY);
        const bottomY = Math.max(c.entryY, c.slY);
        ctx.fillStyle = `${COLOR_SL}, 0.06)`;
        ctx.fillRect(leftX, topY, rightX - leftX, bottomY - topY);
      }

      // ── Layer 2: Horizontal lines ──
      // Entry line
      this._drawHLine(ctx, c.entryY, leftX, rightX, `${COLOR_ENTRY}, 0.8)`, [6, 3]);

      // TP line
      if (c.tpY !== null) {
        this._drawHLine(ctx, c.tpY, leftX, rightX, `${COLOR_TP}, 0.8)`, [6, 3]);
      }

      // SL line
      if (c.slY !== null) {
        this._drawHLine(ctx, c.slY, leftX, rightX, `${COLOR_SL}, 0.8)`, [6, 3]);
      }

      // ── Layer 3: Labels on right side ──
      const labelX = rightX - 6;

      // Entry label
      this._drawPriceLabel(
        ctx,
        labelX,
        c.entryY,
        `${COLOR_ENTRY}`,
        c.side === 'long' ? 'LONG' : 'SHORT',
        c.entryPrice,
        null,
        null,
      );

      // TP label
      if (c.tpY !== null && c.tpPrice !== null) {
        const tpPnl = c.side === 'long'
          ? (c.tpPrice - c.entryPrice) * c.size
          : (c.entryPrice - c.tpPrice) * c.size;
        const tpPnlPct = ((c.tpPrice - c.entryPrice) / c.entryPrice) * 100
          * (c.side === 'long' ? 1 : -1);
        this._drawPriceLabel(ctx, labelX, c.tpY, `${COLOR_TP}`, 'TP', c.tpPrice, tpPnl, tpPnlPct);
      }

      // SL label
      if (c.slY !== null && c.slPrice !== null) {
        const slPnl = c.side === 'long'
          ? (c.slPrice - c.entryPrice) * c.size
          : (c.entryPrice - c.slPrice) * c.size;
        const slPnlPct = ((c.slPrice - c.entryPrice) / c.entryPrice) * 100
          * (c.side === 'long' ? 1 : -1);
        this._drawPriceLabel(ctx, labelX, c.slY, `${COLOR_SL}`, 'SL', c.slPrice, slPnl, slPnlPct);
      }

      // ── Layer 4: Current unrealized P&L indicator ──
      const uPnl = c.side === 'long'
        ? (c.currentPrice - c.entryPrice) * c.size
        : (c.entryPrice - c.currentPrice) * c.size;
      const uPnlPct = ((c.currentPrice - c.entryPrice) / c.entryPrice) * 100
        * (c.side === 'long' ? 1 : -1);
      const pnlColor = uPnl >= 0 ? COLOR_TP : COLOR_SL;

      // Small current price marker on the right price axis area
      this._drawCurrentPnlBadge(ctx, rightX, c.currentY, pnlColor, uPnl, uPnlPct);
    });
  }

  private _drawHLine(
    ctx: CanvasRenderingContext2D,
    y: number,
    x1: number,
    x2: number,
    color: string,
    dash: number[],
  ) {
    ctx.beginPath();
    ctx.setLineDash(dash);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  private _drawPriceLabel(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    baseColor: string,
    tag: string,
    price: number,
    pnl: number | null,
    pnlPct: number | null,
  ) {
    ctx.font = 'bold 10px Inter, sans-serif';
    const priceStr = formatPrice(price);
    const tagStr = tag;

    let fullText = `${tagStr}  ${priceStr}`;
    if (pnl !== null && pnlPct !== null) {
      const sign = pnl >= 0 ? '+' : '';
      fullText += `  ${sign}$${pnl.toFixed(2)} (${sign}${pnlPct.toFixed(2)}%)`;
    }

    const textWidth = ctx.measureText(fullText).width;
    const padding = 6;
    const labelH = 18;
    const labelW = textWidth + padding * 2;
    const labelX = x - labelW;
    const labelY = y - labelH / 2;

    // Background
    ctx.fillStyle = `${baseColor}, 0.15)`;
    ctx.beginPath();
    ctx.roundRect(labelX, labelY, labelW, labelH, 3);
    ctx.fill();

    // Border
    ctx.strokeStyle = `${baseColor}, 0.5)`;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Text
    ctx.fillStyle = `${baseColor}, 1)`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(fullText, x - padding, y);
    ctx.textAlign = 'left'; // reset
  }

  private _drawCurrentPnlBadge(
    ctx: CanvasRenderingContext2D,
    _rightX: number,
    y: number,
    baseColor: string,
    pnl: number,
    pnlPct: number,
  ) {
    const sign = pnl >= 0 ? '+' : '';
    const text = `${sign}$${pnl.toFixed(2)} (${sign}${pnlPct.toFixed(2)}%)`;
    ctx.font = 'bold 10px Inter, sans-serif';
    const textWidth = ctx.measureText(text).width;
    const padding = 5;
    const badgeW = textWidth + padding * 2;
    const badgeH = 16;
    const badgeX = 8;
    const badgeY = y - badgeH / 2;

    // Background
    ctx.fillStyle = `${baseColor}, 0.2)`;
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 3);
    ctx.fill();

    // Border
    ctx.strokeStyle = `${baseColor}, 0.6)`;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Text
    ctx.fillStyle = `${baseColor}, 1)`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, badgeX + padding, y);

    // Small connecting line from badge to left
    ctx.beginPath();
    ctx.setLineDash([2, 2]);
    ctx.strokeStyle = `${baseColor}, 0.4)`;
    ctx.moveTo(badgeX + badgeW, y);
    ctx.lineTo(badgeX + badgeW + 20, y);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

class PositionLinePaneView implements IPrimitivePaneView {
  private _coords: LineCoords | null = null;

  update(coords: LineCoords | null) {
    this._coords = coords;
  }

  renderer(): IPrimitivePaneRenderer | null {
    if (!this._coords) return null;
    return new PositionLineRenderer(this._coords);
  }
}

export class PositionLinePrimitive implements ISeriesPrimitive<Time> {
  private _data: PositionLineData | null;
  private _paneView: PositionLinePaneView;
  private _attached: SeriesAttachedParameter<Time, SeriesType> | null = null;

  constructor(data: PositionLineData | null = null) {
    this._data = data;
    this._paneView = new PositionLinePaneView();
  }

  /** Update position data without recreating the primitive */
  setData(data: PositionLineData | null) {
    this._data = data;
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
    if (!this._attached || !this._data) {
      this._paneView.update(null);
      return;
    }

    const { chart, series } = this._attached;
    const timeScale = chart.timeScale();

    const entryY = series.priceToCoordinate(this._data.entryPrice);
    const currentY = series.priceToCoordinate(this._data.currentPrice);
    const entryX = timeScale.timeToCoordinate(this._data.entryTime as UTCTimestamp);

    if (entryY === null || currentY === null) {
      this._paneView.update(null);
      return;
    }

    const slY = this._data.stopLoss !== null
      ? series.priceToCoordinate(this._data.stopLoss)
      : null;
    const tpY = this._data.takeProfit !== null
      ? series.priceToCoordinate(this._data.takeProfit)
      : null;

    // Get the right edge of the visible area
    const visibleRange = timeScale.getVisibleLogicalRange();
    const rightEdge = visibleRange ? visibleRange.to : 0;

    this._paneView.update({
      entryY,
      slY,
      tpY,
      currentY,
      entryX: entryX ?? 0,
      rightEdge,
      side: this._data.side,
      entryPrice: this._data.entryPrice,
      slPrice: this._data.stopLoss,
      tpPrice: this._data.takeProfit,
      currentPrice: this._data.currentPrice,
      size: this._data.size,
      equity: this._data.equity,
    });
  }

  paneViews() {
    return [this._paneView];
  }
}

function formatPrice(price: number): string {
  if (price >= 1000) return price.toFixed(2);
  if (price >= 1) return price.toFixed(4);
  return price.toFixed(6);
}
