import type { DrawingType, DrawingPoint } from '@/shared/types/market';

export type DrawingState = 'Idle' | 'Ready' | 'Drawing' | 'Complete';

export class DrawingInteraction {
  private state: DrawingState = 'Idle';
  private toolType: DrawingType | null = null;
  private points: DrawingPoint[] = [];
  private onComplete: ((type: DrawingType, points: DrawingPoint[]) => void) | null = null;

  activate(type: DrawingType, onComplete: (type: DrawingType, points: DrawingPoint[]) => void) {
    this.toolType = type;
    this.points = [];
    this.state = 'Ready';
    this.onComplete = onComplete;
  }

  deactivate() {
    this.state = 'Idle';
    this.toolType = null;
    this.points = [];
    this.onComplete = null;
  }

  getState(): DrawingState {
    return this.state;
  }

  getToolType(): DrawingType | null {
    return this.toolType;
  }

  getPoints(): DrawingPoint[] {
    return [...this.points];
  }

  handleClick(point: DrawingPoint) {
    if (this.state === 'Idle' || !this.toolType) return;

    const requiredPoints = this.getRequiredPoints();

    if (this.state === 'Ready') {
      this.points = [point];
      if (requiredPoints === 1) {
        this.state = 'Complete';
        this.onComplete?.(this.toolType, this.points);
        this.deactivate();
      } else {
        this.state = 'Drawing';
      }
    } else if (this.state === 'Drawing') {
      this.points.push(point);
      if (this.points.length >= requiredPoints) {
        this.state = 'Complete';
        this.onComplete?.(this.toolType, this.points);
        this.deactivate();
      }
    }
  }

  private getRequiredPoints(): number {
    switch (this.toolType) {
      case 'HorizontalLine':
      case 'VerticalLine':
        return 1;
      case 'TrendLine':
      case 'Ray':
      case 'FibonacciRetracement':
        return 2;
      default:
        return 2;
    }
  }
}
