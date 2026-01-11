# SketchBoard - Excalidraw-style Whiteboard

A high-performance, browser-based collaborative whiteboard application built with Next.js, Konva, and TypeScript. SketchBoard allows users to create hand-drawn style diagrams, shapes, and text on an infinite canvas.

## 🎯 Project Status

**Status**: MVP Complete ✅  
**Version**: 1.0  
**Tech Stack**: Next.js 16 (App Router), Konva, TypeScript, Zustand, Tailwind CSS

## 🚀 Features

### ✅ Implemented (MVP)
- ✨ **Infinite Canvas** with pan & zoom (Ctrl + wheel to zoom)
- 🎨 **Shape Tools**: Pencil, Rectangle, Ellipse, Arrow, Text
- 🎯 **Select Tool**: Click to select, drag to move, transform handles to resize
- ↶ **Undo/Redo** with 100-step history (snapshot-based)
- ⌨️ **Keyboard Shortcuts** for all tools and actions
- 💾 **Export**: PNG (high-res) and JSON formats
- 📂 **Import**: Load saved JSON files
- 💿 **Local Persistence**: Auto-save to localStorage (1s debounce)
- 🎛️ **Responsive UI**: Adapts to window size

### 🚫 Explicitly Out of Scope (Future)
- Authentication
- Cloud sync
- Real-time collaboration
- Comments/reactions
- Version history

## 📐 Architecture

### Design Principles

> **Core Rule**: UI never mutates canvas directly. Canvas renders pure data.

```
┌────────────┐
│   UI Layer │  (Toolbar, Panels)
└─────┬──────┘
      │
┌─────▼──────┐
│ State Core │  (Zustand Store)
└─────┬──────┘
      │
┌─────▼──────┐
│ Render Eng │  (Konva)
└─────┬──────┘
      │
┌─────▼──────┐
│ Utilities  │  (Hit Test, Export, Commands)
└────────────┘
```

### State Management

**Store**: Zustand (`lib/store.ts`)
- **Shapes**: Immutable array of shape objects
- **History**: Snapshot-based undo/redo (max 100 snapshots)
- **Selection**: Array of selected shape IDs
- **Tool**: Current active tool
- **Viewport**: Pan/zoom state

**Key Invariants**:
1. Shapes are immutable - every update creates a new object
2. No Konva nodes stored in state
3. History pushed only on completed actions (not during drag/draw)

### Data Model

**Shape Interface** (Single Source of Truth):
```typescript
interface Shape {
  id: string;              // nanoid
  type: ShapeType;         // 'pencil' | 'rect' | 'ellipse' | 'arrow' | 'text'
  x: number;
  y: number;
  width?: number;
  height?: number;
  points?: number[];       // For pencil and arrow
  text?: string;           // For text shapes
  stroke: string;
  fill: string;
  strokeWidth: number;
  roughness: number;       // Future: rough.js integration
  rotation: number;
}
```

## 🎮 User Interactions

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `V` | Select tool |
| `P` | Pencil tool |
| `R` | Rectangle tool |
| `O` | Ellipse tool |
| `A` | Arrow tool |
| `T` | Text tool |
| `Space` | Pan tool (hold) |
| `Ctrl+Z` | Undo |
| `Ctrl+Shift+Z` / `Ctrl+Y` | Redo |
| `Delete` / `Backspace` | Delete selected shapes |
| `Ctrl+Wheel` | Zoom in/out |

## 🗂️ Project Structure

```
excalidraw-clone/
├── app/
│   ├── page.tsx           # Main application page
│   ├── layout.tsx         # Root layout
│   └── globals.css        # Global styles
├── components/
│   ├── Canvas.tsx         # Main canvas component (Konva Stage)
│   ├── ShapeRenderer.tsx  # Individual shape renderers
│   ├── Toolbar.tsx        # Tool selection UI
│   └── ExportPanel.tsx    # Export/import controls
├── lib/
│   ├── types.ts           # TypeScript interfaces
│   ├── shapes.ts          # Shape utilities (hit test, bounds)
│   └── store.ts           # Zustand state management
├── hooks/
│   ├── useKeyboardShortcuts.ts  # Global keyboard handler
│   └── usePersistence.ts        # Auto-save/load logic
└── package.json
```

## 🚦 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Development Server
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 🧪 Testing Checklist

### ✅ Definition of Done
- [x] No console errors
- [x] Undo/redo works flawlessly
- [x] Refresh does not lose data (localStorage)
- [x] Export PNG matches canvas
- [x] All keyboard shortcuts functional
- [x] README explains architecture clearly

## 🎨 Technical Highlights

### Hit Testing System
Shape-specific collision detection with reverse iteration (top-most first):
- **Rect/Ellipse/Text**: Bounding box check
- **Pencil**: Distance to line segments (threshold-based)
- **Arrow**: Distance to line segment

### Undo/Redo System
Snapshot-based history:
- Stores full shape arrays (max 100 snapshots)
- Only committed actions create snapshots
- Live updates don't push history until complete

### Performance Optimizations
- React-Konva memoization prevents unnecessary re-renders
- No React state for pointer movement
- Debounced auto-save (1s)
- Immutable updates for efficient change detection

## 📝 Future Enhancements

### Phase 2 (Next)
- [ ] Rough.js integration for hand-drawn style
- [ ] Text editing (double-click to edit)
- [ ] Shape styling panel (color, stroke width)
- [ ] Multi-selection (Shift+click)
- [ ] Copy/paste (Ctrl+C/V)

### Phase 3 (Later)
- [ ] Real-time collaboration (WebSockets)
- [ ] Cloud persistence
- [ ] User authentication
- [ ] Shareable links
- [ ] Version history

## 🐛 Known Issues

1. **Text editing**: Shows placeholder only (double-click edit not implemented)
2. **Rough.js**: Not integrated yet (shapes are clean, not hand-drawn)
3. **Mobile**: Touch interactions not optimized

## 📜 License

MIT License

## 🙏 Acknowledgments

- **Excalidraw** - Inspiration and design patterns
- **Konva** - High-performance canvas library
- **Zustand** - Elegant state management
- **Next.js** - React framework excellence

---

**Status**: Design-Locked MVP Complete ✅  
**Built**: January 10, 2026

