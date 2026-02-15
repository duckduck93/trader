# TradingView Clone - E2E Test Scenarios

## Overview

End-to-end test scenarios for the TradingView clone application using **Playwright MCP**.
All tests target `http://localhost:5173` (Vite dev server) and verify UI behavior against the live Binance API.

---

## Test Environment

| Item | Value |
|------|-------|
| Framework | Playwright |
| Base URL | `http://localhost:5173` |
| Browsers | Chromium, Firefox, WebKit |
| Data Source | Binance REST API + WebSocket |
| Default Symbol | BTCUSDT |
| Default Timeframe | 1h |
| Default Chart Type | Candlestick |

---

## TS-01: Application Loading

### TS-01-01: Initial page load
| Field | Value |
|-------|-------|
| **Precondition** | Dev server running |
| **Steps** | 1. Navigate to `/` |
| **Expected** | - Page loads without errors<br>- Header bar visible (symbol, timeframes, chart type, indicators, theme toggle)<br>- Chart canvas renders<br>- Drawing toolbar visible on left<br>- Watchlist panel visible on right<br>- Alert panel visible below watchlist |

### TS-01-02: Chart data loads from Binance REST API
| Field | Value |
|-------|-------|
| **Precondition** | Page loaded |
| **Steps** | 1. Wait for "Loading..." overlay to disappear |
| **Expected** | - Loading overlay disappears<br>- Chart canvas contains rendered content (not blank)<br>- No console errors related to API fetch |

---

## TS-02: Symbol Search

### TS-02-01: Open symbol search dropdown
| Field | Value |
|-------|-------|
| **Steps** | 1. Click the active symbol button (shows "BTCUSDT") in header |
| **Expected** | - Dropdown appears below the button<br>- Search input is auto-focused<br>- Symbol list shows up to 50 results |

### TS-02-02: Search and filter symbols
| Field | Value |
|-------|-------|
| **Precondition** | Symbol dropdown is open |
| **Steps** | 1. Type "ETH" in search input |
| **Expected** | - Results filtered to symbols containing "ETH"<br>- ETHUSDT visible in results |

### TS-02-03: Select a symbol
| Field | Value |
|-------|-------|
| **Precondition** | Symbol dropdown is open, "ETH" typed |
| **Steps** | 1. Click on ETHUSDT in results |
| **Expected** | - Dropdown closes<br>- Header shows "ETHUSDT"<br>- Chart reloads with ETH data<br>- Loading indicator briefly appears |

### TS-02-04: Close dropdown on outside click
| Field | Value |
|-------|-------|
| **Precondition** | Symbol dropdown is open |
| **Steps** | 1. Click outside the dropdown area |
| **Expected** | - Dropdown closes<br>- Symbol unchanged |

---

## TS-03: Timeframe Selector

### TS-03-01: Display quick timeframe buttons
| Field | Value |
|-------|-------|
| **Steps** | 1. Observe header toolbar |
| **Expected** | - Buttons visible: 1m, 5m, 15m, 1H, 4H, 1D, 1W<br>- Current timeframe (1H) has active/highlighted style |

### TS-03-02: Switch timeframe
| Field | Value |
|-------|-------|
| **Steps** | 1. Click "5m" button |
| **Expected** | - "5m" button becomes active (highlighted)<br>- "1H" button becomes inactive<br>- Chart reloads with 5-minute candles<br>- Loading indicator appears during data fetch |

### TS-03-03: Switch to daily timeframe
| Field | Value |
|-------|-------|
| **Steps** | 1. Click "1D" button |
| **Expected** | - "1D" button active<br>- Chart shows daily candles (wider bars, longer time range) |

---

## TS-04: Chart Type Selector

### TS-04-01: Open chart type dropdown
| Field | Value |
|-------|-------|
| **Steps** | 1. Click the chart type button (shows "Candles") |
| **Expected** | - Dropdown opens showing: Candles, Line, Area, Bars<br>- "Candles" has active/accent color |

### TS-04-02: Switch to Line chart
| Field | Value |
|-------|-------|
| **Steps** | 1. Open chart type dropdown<br>2. Click "Line" |
| **Expected** | - Dropdown closes<br>- Button label changes to "Line"<br>- Chart renders as a line chart |

### TS-04-03: Switch to Area chart
| Field | Value |
|-------|-------|
| **Steps** | 1. Open chart type dropdown<br>2. Click "Area" |
| **Expected** | - Button label changes to "Area"<br>- Chart renders as an area chart with fill |

### TS-04-04: Switch to Bar chart
| Field | Value |
|-------|-------|
| **Steps** | 1. Open chart type dropdown<br>2. Click "Bars" |
| **Expected** | - Button label changes to "Bars"<br>- Chart renders as OHLC bar chart |

### TS-04-05: Switch back to Candlestick
| Field | Value |
|-------|-------|
| **Steps** | 1. Open chart type dropdown<br>2. Click "Candles" |
| **Expected** | - Button reverts to "Candles"<br>- Chart renders as candlestick chart |

---

## TS-05: Indicator System

### TS-05-01: Open indicator modal
| Field | Value |
|-------|-------|
| **Steps** | 1. Click "Indicators" button in header |
| **Expected** | - Modal opens with title "Indicators"<br>- Search input visible<br>- Available indicators listed: SMA, EMA, RSI, MACD, Bollinger Bands, Volume, VWAP, Stochastic, ATR, Ichimoku<br>- Each shows "Overlay" or "Pane" badge |

### TS-05-02: Search indicators
| Field | Value |
|-------|-------|
| **Precondition** | Indicator modal is open |
| **Steps** | 1. Type "MA" in search input |
| **Expected** | - Filtered list shows: SMA, EMA, MACD (names containing "MA") |

### TS-05-03: Add overlay indicator (SMA)
| Field | Value |
|-------|-------|
| **Steps** | 1. Open indicator modal<br>2. Click "SMA" |
| **Expected** | - "Active" section appears in modal<br>- SMA listed with color dot and params "(20)"<br>- SMA line rendered on main chart |

### TS-05-04: Add pane indicator (RSI)
| Field | Value |
|-------|-------|
| **Steps** | 1. Open indicator modal<br>2. Click "RSI" |
| **Expected** | - RSI appears in Active section with params "(14)"<br>- New indicator pane appears below main chart<br>- RSI line visible in the pane |

### TS-05-05: Add multiple indicators
| Field | Value |
|-------|-------|
| **Steps** | 1. Add SMA<br>2. Add EMA<br>3. Add MACD |
| **Expected** | - 3 indicators in Active list<br>- SMA + EMA overlays on main chart<br>- MACD pane below main chart |

### TS-05-06: Remove indicator
| Field | Value |
|-------|-------|
| **Precondition** | SMA indicator is active |
| **Steps** | 1. Open indicator modal<br>2. Click "x" button next to SMA in Active list |
| **Expected** | - SMA removed from Active list<br>- SMA line removed from chart |

### TS-05-07: Close indicator modal with Escape
| Field | Value |
|-------|-------|
| **Precondition** | Indicator modal is open |
| **Steps** | 1. Press Escape key |
| **Expected** | - Modal closes |

### TS-05-08: Close indicator modal by clicking overlay
| Field | Value |
|-------|-------|
| **Precondition** | Indicator modal is open |
| **Steps** | 1. Click the dark overlay behind the modal |
| **Expected** | - Modal closes |

---

## TS-06: Drawing Tools

### TS-06-01: Drawing toolbar visible
| Field | Value |
|-------|-------|
| **Steps** | 1. Observe left sidebar |
| **Expected** | - 5 tool buttons visible: ╲ (Trend Line), ― (Horizontal Line), │ (Vertical Line), ╱ (Ray), F (Fibonacci)<br>- Clear all button (✕) at bottom |

### TS-06-02: Activate Horizontal Line tool
| Field | Value |
|-------|-------|
| **Steps** | 1. Click "―" button in drawing toolbar |
| **Expected** | - Button becomes active (highlighted)<br>- Chart cursor changes to crosshair |

### TS-06-03: Draw a horizontal line
| Field | Value |
|-------|-------|
| **Precondition** | Horizontal Line tool active |
| **Steps** | 1. Click on the chart canvas |
| **Expected** | - Horizontal price line rendered at clicked price level<br>- Drawing tool deactivates<br>- Cursor returns to default |

### TS-06-04: Activate Trend Line tool
| Field | Value |
|-------|-------|
| **Steps** | 1. Click "╲" button |
| **Expected** | - Trend Line button active<br>- Cursor becomes crosshair |

### TS-06-05: Draw a Fibonacci retracement
| Field | Value |
|-------|-------|
| **Steps** | 1. Click "F" button<br>2. Click first point on chart<br>3. Click second point on chart |
| **Expected** | - Fibonacci button activates on first click<br>- After 2 points placed, Fibonacci levels rendered (0%, 23.6%, 38.2%, 50%, 61.8%, 78.6%, 100%)<br>- Tool deactivates |

### TS-06-06: Deactivate drawing tool by re-clicking
| Field | Value |
|-------|-------|
| **Precondition** | A drawing tool is active |
| **Steps** | 1. Click the same tool button again |
| **Expected** | - Tool deactivates<br>- Cursor returns to default |

### TS-06-07: Clear all drawings
| Field | Value |
|-------|-------|
| **Precondition** | One or more drawings exist on chart |
| **Steps** | 1. Click "✕" (Clear All) button at bottom of toolbar |
| **Expected** | - All drawing lines removed from chart<br>- No drawings in localStorage |

---

## TS-07: Watchlist Panel

### TS-07-01: Default watchlist symbols
| Field | Value |
|-------|-------|
| **Steps** | 1. Observe right sidebar watchlist |
| **Expected** | - 5 default symbols: BTC, ETH, BNB, SOL, XRP<br>- Each shows: symbol name, "USDT" label, price, 24h change %<br>- Active symbol (BTC) has highlighted background |

### TS-07-02: Real-time price updates
| Field | Value |
|-------|-------|
| **Steps** | 1. Observe watchlist for 5 seconds |
| **Expected** | - Prices update in real-time (values change)<br>- Positive changes shown in green (up-color)<br>- Negative changes shown in red (down-color) |

### TS-07-03: Click watchlist item to change symbol
| Field | Value |
|-------|-------|
| **Steps** | 1. Click "ETH" in watchlist |
| **Expected** | - ETH row becomes highlighted<br>- Header symbol changes to "ETHUSDT"<br>- Chart reloads with ETHUSDT data |

### TS-07-04: Add symbol to watchlist
| Field | Value |
|-------|-------|
| **Steps** | 1. Click "+" button in watchlist header<br>2. Type "DOGE" in search<br>3. Click DOGEUSDT in results |
| **Expected** | - "Add Symbol" modal opens<br>- Results filtered after typing<br>- Modal closes after selection<br>- DOGE appears in watchlist<br>- Real-time price starts streaming |

### TS-07-05: Already-added symbols shown as disabled
| Field | Value |
|-------|-------|
| **Precondition** | Add Symbol modal is open |
| **Steps** | 1. Observe BTCUSDT in the add symbol list |
| **Expected** | - BTCUSDT row shows "Added" badge<br>- Row is disabled (opacity-50, not clickable) |

### TS-07-06: Remove symbol from watchlist
| Field | Value |
|-------|-------|
| **Steps** | 1. Hover over SOL in watchlist<br>2. Click the "x" remove button |
| **Expected** | - SOL removed from watchlist<br>- Only 4 symbols remain<br>- Change persisted to localStorage |

---

## TS-08: Alert System

### TS-08-01: Empty alert state
| Field | Value |
|-------|-------|
| **Steps** | 1. Observe alert panel below watchlist |
| **Expected** | - Header shows "Alerts" with "+" button<br>- Body shows "No alerts set" message |

### TS-08-02: Open create alert dialog
| Field | Value |
|-------|-------|
| **Steps** | 1. Click "+" button in alerts header |
| **Expected** | - "Create Alert" modal opens<br>- Symbol auto-populated with current active symbol<br>- Condition buttons: Above, Below, Cross (Above selected by default)<br>- Price input field<br>- Message input field (optional)<br>- "Create Alert" submit button |

### TS-08-03: Create a price alert
| Field | Value |
|-------|-------|
| **Steps** | 1. Open create alert dialog<br>2. Select "Below" condition<br>3. Enter "50000" as price<br>4. Enter "BTC dropped" as message<br>5. Click "Create Alert" |
| **Expected** | - Modal closes<br>- Alert appears in alert panel<br>- Shows: BTCUSDT, "below 50000"<br>- Alert saved to localStorage |

### TS-08-04: Create alert without message
| Field | Value |
|-------|-------|
| **Steps** | 1. Open create alert dialog<br>2. Keep "Above" condition<br>3. Enter "100000" as price<br>4. Leave message empty<br>5. Click "Create Alert" |
| **Expected** | - Alert created successfully without message<br>- Appears in alert list |

### TS-08-05: Reject invalid price
| Field | Value |
|-------|-------|
| **Steps** | 1. Open create alert dialog<br>2. Leave price empty or enter "0"<br>3. Click "Create Alert" |
| **Expected** | - Alert NOT created<br>- Modal stays open |

### TS-08-06: Remove an alert
| Field | Value |
|-------|-------|
| **Precondition** | At least one alert exists |
| **Steps** | 1. Click "x" button on the alert row |
| **Expected** | - Alert removed from list<br>- If no alerts remain, "No alerts set" message appears<br>- Removal persisted to localStorage |

### TS-08-07: Close alert dialog with Escape
| Field | Value |
|-------|-------|
| **Precondition** | Create alert dialog is open |
| **Steps** | 1. Press Escape key |
| **Expected** | - Dialog closes without creating alert |

---

## TS-09: Theme Toggle

### TS-09-01: Default theme is dark
| Field | Value |
|-------|-------|
| **Steps** | 1. Load page (clear localStorage first) |
| **Expected** | - Page renders in dark theme<br>- Background is dark color<br>- Sun icon visible in header (toggle to light) |

### TS-09-02: Toggle to light theme
| Field | Value |
|-------|-------|
| **Steps** | 1. Click sun icon in header |
| **Expected** | - Theme switches to light<br>- Background becomes light color<br>- Moon icon replaces sun icon<br>- Chart colors update to light theme |

### TS-09-03: Toggle back to dark theme
| Field | Value |
|-------|-------|
| **Precondition** | Light theme is active |
| **Steps** | 1. Click moon icon in header |
| **Expected** | - Theme switches back to dark<br>- Sun icon returns |

### TS-09-04: Theme persists on reload
| Field | Value |
|-------|-------|
| **Steps** | 1. Toggle to light theme<br>2. Reload the page |
| **Expected** | - Page loads in light theme<br>- Moon icon visible (not sun) |

---

## TS-10: localStorage Persistence

### TS-10-01: Watchlist persists on reload
| Field | Value |
|-------|-------|
| **Steps** | 1. Add "DOGEUSDT" to watchlist<br>2. Reload page |
| **Expected** | - DOGEUSDT still in watchlist after reload |

### TS-10-02: Alerts persist on reload
| Field | Value |
|-------|-------|
| **Steps** | 1. Create an alert<br>2. Reload page |
| **Expected** | - Alert still visible in alert panel after reload |

### TS-10-03: Drawings persist on reload
| Field | Value |
|-------|-------|
| **Steps** | 1. Draw a horizontal line<br>2. Reload page |
| **Expected** | - Horizontal line still rendered on chart after reload |

### TS-10-04: Theme persists on reload
| Field | Value |
|-------|-------|
| **Steps** | 1. Switch to light theme<br>2. Reload page |
| **Expected** | - Light theme still active after reload |

---

## TS-11: Responsive & Layout

### TS-11-01: Layout structure integrity
| Field | Value |
|-------|-------|
| **Steps** | 1. Load page at 1920x1080 |
| **Expected** | - Header spans full width<br>- Drawing toolbar on left (40px wide)<br>- Chart area fills remaining center space<br>- Watchlist + Alert sidebar on right (240px wide) |

### TS-11-02: Chart resizes on window resize
| Field | Value |
|-------|-------|
| **Steps** | 1. Resize browser window |
| **Expected** | - Chart canvas resizes to fit available space<br>- No overflow or scrollbars on main chart |

---

## TS-12: WebSocket Real-time Updates

### TS-12-01: Chart receives real-time kline updates
| Field | Value |
|-------|-------|
| **Steps** | 1. Load chart<br>2. Observe for 10 seconds |
| **Expected** | - Last candle updates in real-time<br>- Volume bar updates |

### TS-12-02: WebSocket reconnects after disconnect
| Field | Value |
|-------|-------|
| **Steps** | 1. Load chart<br>2. Simulate network disconnect<br>3. Restore network |
| **Expected** | - Data resumes streaming after reconnection |

---

## TS-13: Keyboard Shortcuts

### TS-13-01: Escape closes modals
| Field | Value |
|-------|-------|
| **Steps** | 1. Open any modal (Indicators / Add Symbol / Create Alert)<br>2. Press Escape |
| **Expected** | - Modal closes |

---

## TS-14: Error Handling

### TS-14-01: Invalid API response handling
| Field | Value |
|-------|-------|
| **Steps** | 1. Block Binance API via network mock<br>2. Load page |
| **Expected** | - App does not crash<br>- Loading state shown or graceful fallback |

---

## Test Priority Matrix

| Priority | Scenarios | Rationale |
|----------|-----------|-----------|
| **P0 - Critical** | TS-01, TS-02, TS-03, TS-04 | Core chart functionality |
| **P1 - High** | TS-05, TS-06, TS-07, TS-08 | Feature modules |
| **P2 - Medium** | TS-09, TS-10, TS-11 | Persistence & layout |
| **P3 - Low** | TS-12, TS-13, TS-14 | Edge cases & resilience |

---

## Playwright MCP Integration Notes

- Use `playwright_navigate` to load the app
- Use `playwright_click` / `playwright_fill` for interactions
- Use `playwright_screenshot` to capture visual state
- Use `playwright_evaluate` to inspect localStorage and Zustand store state
- Use `playwright_expect` for assertions on element visibility and text content
- Network mocking via `playwright_evaluate` + route interception for TS-14