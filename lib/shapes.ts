import { Shape, ShapeType, StyleOptions } from './types';
import { nanoid } from 'nanoid';

// Default style configuration
export const DEFAULT_STYLE: StyleOptions = {
  stroke: '#000000',
  fill: 'transparent',
  strokeWidth: 2,
  roughness: 1,
};

// Create a new shape with defaults
export function createShape(
  type: ShapeType,
  x: number,
  y: number,
  style: Partial<StyleOptions> = {}
): Shape {
  const mergedStyle = { ...DEFAULT_STYLE, ...style };
  
  return {
    id: nanoid(),
    type,
    x,
    y,
    width: 0,
    height: 0,
    stroke: mergedStyle.stroke,
    fill: mergedStyle.fill,
    strokeWidth: mergedStyle.strokeWidth,
    roughness: mergedStyle.roughness,
    rotation: 0,
  };
}

// Hit test helper - check if point is inside shape bounds
export function hitTest(point: { x: number; y: number }, shape: Shape): boolean {
  const { x, y, width = 0, height = 0, type } = shape;
  
  // For pencil, check if point is near any line segment
  if (type === 'pencil' && shape.points) {
    const threshold = shape.strokeWidth + 5;
    for (let i = 0; i < shape.points.length - 2; i += 2) {
      const x1 = shape.x + shape.points[i];
      const y1 = shape.y + shape.points[i + 1];
      const x2 = shape.x + (shape.points[i + 2] || shape.points[i]);
      const y2 = shape.y + (shape.points[i + 3] || shape.points[i + 1]);
      
      const dist = distanceToLineSegment(point, { x: x1, y: y1 }, { x: x2, y: y2 });
      if (dist < threshold) return true;
    }
    return false;
  }
  
  // For arrows, check line segment
  if (type === 'arrow' && shape.points && shape.points.length >= 4) {
    const threshold = shape.strokeWidth + 5;
    const x1 = shape.x + shape.points[0];
    const y1 = shape.y + shape.points[1];
    const x2 = shape.x + shape.points[2];
    const y2 = shape.y + shape.points[3];
    
    const dist = distanceToLineSegment(point, { x: x1, y: y1 }, { x: x2, y: y2 });
    return dist < threshold;
  }
  
  // For rect, ellipse, text - simple bounding box check
  return (
    point.x >= x &&
    point.x <= x + width &&
    point.y >= y &&
    point.y <= y + height
  );
}

// Distance from point to line segment
function distanceToLineSegment(
  point: { x: number; y: number },
  start: { x: number; y: number },
  end: { x: number; y: number }
): number {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  
  if (lengthSquared === 0) {
    return Math.sqrt((point.x - start.x) ** 2 + (point.y - start.y) ** 2);
  }
  
  let t = ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared;
  t = Math.max(0, Math.min(1, t));
  
  const projX = start.x + t * dx;
  const projY = start.y + t * dy;
  
  return Math.sqrt((point.x - projX) ** 2 + (point.y - projY) ** 2);
}

// Find topmost shape at point
export function findShapeAtPoint(
  point: { x: number; y: number },
  shapes: Shape[]
): Shape | null {
  // Iterate in reverse (top to bottom)
  for (let i = shapes.length - 1; i >= 0; i--) {
    if (hitTest(point, shapes[i])) {
      return shapes[i];
    }
  }
  return null;
}

// Calculate bounding box for a shape
export function getShapeBounds(shape: Shape): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  if (shape.type === 'pencil' && shape.points && shape.points.length > 0) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    
    for (let i = 0; i < shape.points.length; i += 2) {
      const x = shape.x + shape.points[i];
      const y = shape.y + shape.points[i + 1];
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
    
    return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
  }
  
  return {
    x: shape.x,
    y: shape.y,
    width: shape.width || 0,
    height: shape.height || 0,
  };
}
