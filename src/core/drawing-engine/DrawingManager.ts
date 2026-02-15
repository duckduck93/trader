import type { DrawingTool, DrawingType, DrawingPoint } from '@/shared/types/market';

let nextId = 1;

export class DrawingManager {
  private drawings: DrawingTool[] = [];

  constructor() {
    this.drawings = this.load();
  }

  getAll(): DrawingTool[] {
    return this.drawings;
  }

  add(type: DrawingType, points: DrawingPoint[], color = '#2962ff', lineWidth = 1): DrawingTool {
    const drawing: DrawingTool = {
      id: `draw_${nextId++}`,
      type,
      points,
      color,
      lineWidth,
      visible: true,
    };
    this.drawings.push(drawing);
    this.save();
    return drawing;
  }

  remove(id: string) {
    this.drawings = this.drawings.filter((d) => d.id !== id);
    this.save();
  }

  update(id: string, updates: Partial<DrawingTool>) {
    this.drawings = this.drawings.map((d) => (d.id === id ? { ...d, ...updates } : d));
    this.save();
  }

  clear() {
    this.drawings = [];
    this.save();
  }

  private save() {
    localStorage.setItem('tv-drawings', JSON.stringify(this.drawings));
  }

  private load(): DrawingTool[] {
    try {
      const data = localStorage.getItem('tv-drawings');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }
}
