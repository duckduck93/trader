import type { OHLCV } from '@/shared/types/market';

export interface OrderBlockResult {
  time: number;
  top: number;
  bottom: number;
  type: 'bullish' | 'bearish';
  mitigated: boolean;
  mitigatedIndex: number;
}

function isBullishCandle(candle: OHLCV): boolean {
  return candle.close > candle.open;
}

function isBearishCandle(candle: OHLCV): boolean {
  return candle.close < candle.open;
}

function findSwingHighs(data: OHLCV[], length: number): boolean[] {
  const result = new Array<boolean>(data.length).fill(false);
  for (let i = length; i < data.length - length; i++) {
    let isSwing = true;
    for (let j = 1; j <= length; j++) {
      if (data[i].high <= data[i - j].high || data[i].high <= data[i + j].high) {
        isSwing = false;
        break;
      }
    }
    result[i] = isSwing;
  }
  return result;
}

function findSwingLows(data: OHLCV[], length: number): boolean[] {
  const result = new Array<boolean>(data.length).fill(false);
  for (let i = length; i < data.length - length; i++) {
    let isSwing = true;
    for (let j = 1; j <= length; j++) {
      if (data[i].low >= data[i - j].low || data[i].low >= data[i + j].low) {
        isSwing = false;
        break;
      }
    }
    result[i] = isSwing;
  }
  return result;
}

export function calculateOrderBlocks(
  data: OHLCV[],
  swingLength = 5,
  maxBlocks = 10,
): OrderBlockResult[] {
  if (data.length < swingLength * 2 + 1) return [];

  const swingHighs = findSwingHighs(data, swingLength);
  const swingLows = findSwingLows(data, swingLength);

  let lastSwingHigh = -Infinity;
  let lastSwingLow = Infinity;
  const blocks: OrderBlockResult[] = [];

  for (let i = swingLength; i < data.length; i++) {
    // Track swing levels
    if (swingHighs[i]) {
      lastSwingHigh = data[i].high;
    }
    if (swingLows[i]) {
      lastSwingLow = data[i].low;
    }

    // Bullish OB: price breaks above swing high
    // Find the last bearish candle before the breakout
    if (
      lastSwingHigh > -Infinity &&
      data[i].close > lastSwingHigh &&
      (i === 0 || data[i - 1].close <= lastSwingHigh)
    ) {
      for (let j = i - 1; j >= Math.max(0, i - swingLength * 2); j--) {
        if (isBearishCandle(data[j])) {
          blocks.push({
            time: data[j].time,
            top: data[j].open,
            bottom: data[j].low,
            type: 'bullish',
            mitigated: false,
            mitigatedIndex: data.length,
          });
          break;
        }
      }
      lastSwingHigh = -Infinity;
    }

    // Bearish OB: price breaks below swing low
    // Find the last bullish candle before the breakdown
    if (
      lastSwingLow < Infinity &&
      data[i].close < lastSwingLow &&
      (i === 0 || data[i - 1].close >= lastSwingLow)
    ) {
      for (let j = i - 1; j >= Math.max(0, i - swingLength * 2); j--) {
        if (isBullishCandle(data[j])) {
          blocks.push({
            time: data[j].time,
            top: data[j].high,
            bottom: data[j].open,
            type: 'bearish',
            mitigated: false,
            mitigatedIndex: data.length,
          });
          break;
        }
      }
      lastSwingLow = Infinity;
    }
  }

  // Check mitigation: price revisits the OB zone
  for (const block of blocks) {
    const startIdx = data.findIndex((d) => d.time === block.time);
    if (startIdx === -1) continue;

    for (let i = startIdx + 1; i < data.length; i++) {
      if (block.type === 'bullish' && data[i].low <= block.top) {
        block.mitigated = true;
        block.mitigatedIndex = i;
        break;
      }
      if (block.type === 'bearish' && data[i].high >= block.bottom) {
        block.mitigated = true;
        block.mitigatedIndex = i;
        break;
      }
    }
  }

  // Return the most recent non-mitigated blocks first, then mitigated ones
  const unmitigated = blocks.filter((b) => !b.mitigated);
  const mitigated = blocks.filter((b) => b.mitigated);

  return [...unmitigated.slice(-maxBlocks), ...mitigated.slice(-maxBlocks)].slice(-maxBlocks);
}
