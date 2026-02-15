import { create } from 'zustand';
import type { DrawingTool, IndicatorConfig } from '@/shared/types/market';

interface ChartState {
  indicators: IndicatorConfig[];
  drawings: DrawingTool[];
  activeDrawingTool: string | null;
  crosshairPrice: number | null;
  crosshairTime: number | null;

  addIndicator: (indicator: IndicatorConfig) => void;
  removeIndicator: (id: string) => void;
  updateIndicator: (id: string, updates: Partial<IndicatorConfig>) => void;
  setDrawings: (drawings: DrawingTool[]) => void;
  addDrawing: (drawing: DrawingTool) => void;
  removeDrawing: (id: string) => void;
  setActiveDrawingTool: (tool: string | null) => void;
  setCrosshair: (price: number | null, time: number | null) => void;
}

export const useChartStore = create<ChartState>((set) => ({
  indicators: [],
  drawings: loadDrawings(),
  activeDrawingTool: null,
  crosshairPrice: null,
  crosshairTime: null,

  addIndicator: (indicator) =>
    set((s) => ({ indicators: [...s.indicators, indicator] })),
  removeIndicator: (id) =>
    set((s) => ({ indicators: s.indicators.filter((i) => i.id !== id) })),
  updateIndicator: (id, updates) =>
    set((s) => ({
      indicators: s.indicators.map((i) => (i.id === id ? { ...i, ...updates } : i)),
    })),
  setDrawings: (drawings) => {
    saveDrawings(drawings);
    set({ drawings });
  },
  addDrawing: (drawing) =>
    set((s) => {
      const drawings = [...s.drawings, drawing];
      saveDrawings(drawings);
      return { drawings };
    }),
  removeDrawing: (id) =>
    set((s) => {
      const drawings = s.drawings.filter((d) => d.id !== id);
      saveDrawings(drawings);
      return { drawings };
    }),
  setActiveDrawingTool: (tool) => set({ activeDrawingTool: tool }),
  setCrosshair: (price, time) => set({ crosshairPrice: price, crosshairTime: time }),
}));

function loadDrawings(): DrawingTool[] {
  try {
    const data = localStorage.getItem('tv-drawings');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveDrawings(drawings: DrawingTool[]) {
  localStorage.setItem('tv-drawings', JSON.stringify(drawings));
}
