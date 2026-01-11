// Core shape types
export type ShapeType = 'pencil' | 'rect' | 'ellipse' | 'arrow' | 'text';
export type ToolType = 'select' | 'pencil' | 'rect' | 'ellipse' | 'arrow' | 'text' | 'pan';

// Base shape interface (Single Source of Truth)
export interface Shape {
  id: string;
  type: ShapeType;
  x: number;
  y: number;
  width?: number;
  height?: number;
  points?: number[]; // For pencil and arrow
  text?: string; // For text shapes
  stroke: string;
  fill: string;
  strokeWidth: number;
  roughness: number;
  rotation: number;
}

// Viewport state
export interface Viewport {
  x: number;
  y: number;
  zoom: number;
}

// Canvas save format
export interface CanvasData {
  version: string;
  shapes: Shape[];
  viewport: Viewport;
}

// Canvas state interface
export interface CanvasState {
  shapes: Shape[];
  selectedIds: string[];
  tool: ToolType;
  history: Shape[][];
  historyIndex: number;
  viewport: Viewport;
  
  // Actions
  addShape: (shape: Shape) => void;
  updateShape: (id: string, patch: Partial<Shape>) => void;
  removeShape: (id: string) => void;
  setSelectedIds: (ids: string[]) => void;
  setTool: (tool: ToolType) => void;
  undo: () => void;
  redo: () => void;
  clearCanvas: () => void;
  loadCanvas: (data: CanvasData) => void;
  exportCanvas: () => CanvasData;
  setViewport: (viewport: Partial<Viewport>) => void;
}

// Drawing state (temporary, not persisted)
export interface DrawingState {
  isDrawing: boolean;
  startPoint: { x: number; y: number } | null;
  currentShape: Shape | null;
}

// Style options
export interface StyleOptions {
  stroke: string;
  fill: string;
  strokeWidth: number;
  roughness: number;
}
