import { create } from 'zustand';
import { CanvasState, CanvasData, Shape, ToolType, Viewport } from './types';

const MAX_HISTORY = 100;
const STORAGE_KEY = 'sketchboard-canvas';

const initialViewport: Viewport = {
  x: 0,
  y: 0,
  zoom: 1,
};

// Helper to save snapshot to history
function pushHistory(state: CanvasState, shapes: Shape[]) {
  const newHistory = state.history.slice(0, state.historyIndex + 1);
  newHistory.push(shapes);
  
  // Limit history size
  if (newHistory.length > MAX_HISTORY) {
    newHistory.shift();
    return {
      history: newHistory,
      historyIndex: newHistory.length - 1,
    };
  }
  
  return {
    history: newHistory,
    historyIndex: newHistory.length - 1,
  };
}

export const useCanvasStore = create<CanvasState>((set, get) => ({
  shapes: [],
  selectedIds: [],
  tool: 'select',
  history: [[]],
  historyIndex: 0,
  viewport: initialViewport,

  addShape: (shape: Shape) => {
    set((state) => {
      const newShapes = [...state.shapes, shape];
      const historyUpdate = pushHistory(state, newShapes);
      
      return {
        shapes: newShapes,
        ...historyUpdate,
      };
    });
  },

  updateShape: (id: string, patch: Partial<Shape>) => {
    set((state) => {
      const newShapes = state.shapes.map((shape) =>
        shape.id === id ? { ...shape, ...patch } : shape
      );
      
      // Only push to history if this is a completed action
      // For live updates (like dragging), caller should handle history separately
      return {
        shapes: newShapes,
      };
    });
  },

  removeShape: (id: string) => {
    set((state) => {
      const newShapes = state.shapes.filter((shape) => shape.id !== id);
      const historyUpdate = pushHistory(state, newShapes);
      
      return {
        shapes: newShapes,
        selectedIds: state.selectedIds.filter((selectedId) => selectedId !== id),
        ...historyUpdate,
      };
    });
  },

  setSelectedIds: (ids: string[]) => {
    set({ selectedIds: ids });
  },

  setTool: (tool: ToolType) => {
    set({ tool, selectedIds: [] });
  },

  undo: () => {
    set((state) => {
      if (state.historyIndex > 0) {
        const newIndex = state.historyIndex - 1;
        return {
          shapes: state.history[newIndex],
          historyIndex: newIndex,
          selectedIds: [],
        };
      }
      return state;
    });
  },

  redo: () => {
    set((state) => {
      if (state.historyIndex < state.history.length - 1) {
        const newIndex = state.historyIndex + 1;
        return {
          shapes: state.history[newIndex],
          historyIndex: newIndex,
          selectedIds: [],
        };
      }
      return state;
    });
  },

  clearCanvas: () => {
    set((state) => {
      const historyUpdate = pushHistory(state, []);
      return {
        shapes: [],
        selectedIds: [],
        ...historyUpdate,
      };
    });
  },

  loadCanvas: (data: CanvasData) => {
    set({
      shapes: data.shapes,
      viewport: data.viewport,
      history: [data.shapes],
      historyIndex: 0,
      selectedIds: [],
    });
  },

  exportCanvas: (): CanvasData => {
    const state = get();
    return {
      version: '1.0',
      shapes: state.shapes,
      viewport: state.viewport,
    };
  },

  setViewport: (viewport: Partial<Viewport>) => {
    set((state) => ({
      viewport: { ...state.viewport, ...viewport },
    }));
  },
}));

// Persistence utilities
export function saveToLocalStorage() {
  const state = useCanvasStore.getState();
  const data = state.exportCanvas();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
}

export function loadFromLocalStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const data: CanvasData = JSON.parse(saved);
      // Validate version
      if (data.version === '1.0' && Array.isArray(data.shapes)) {
        useCanvasStore.getState().loadCanvas(data);
      }
    }
  } catch (error) {
    console.error('Failed to load from localStorage:', error);
  }
}

// Helper to commit current shapes to history (for drag end, etc.)
export function commitToHistory() {
  const state = useCanvasStore.getState();
  const historyUpdate = pushHistory(state, state.shapes);
  useCanvasStore.setState(historyUpdate);
}
