'use client';

import { useEffect, useState } from 'react';
import { Canvas } from '@/components/Canvas';
import { Toolbar } from '@/components/Toolbar';
import { ExportPanel } from '@/components/ExportPanel';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { usePersistence } from '@/hooks/usePersistence';

export default function Home() {
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  // Initialize hooks
  useKeyboardShortcuts();
  usePersistence();

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="w-full h-screen overflow-hidden bg-gray-100 relative">
      {/* Canvas Area */}
      <div className="pt-16 w-full h-full">
        <Canvas width={dimensions.width} height={dimensions.height - 64} />
      </div>

      {/* Toolbar */}
      <Toolbar />

      {/* Export Panel */}
      <ExportPanel />

      {/* Instructions */}
      <div className="fixed bottom-4 left-4 bg-white/90 backdrop-blur-sm shadow-lg rounded-lg border border-gray-200 p-3 max-w-xs z-10">
        <h3 className="text-xs font-semibold text-gray-700 mb-2">Shortcuts</h3>
        <div className="text-xs text-gray-600 space-y-1">
          <div><kbd className="bg-gray-200 px-1 rounded">V</kbd> Select</div>
          <div><kbd className="bg-gray-200 px-1 rounded">P</kbd> Pencil</div>
          <div><kbd className="bg-gray-200 px-1 rounded">R</kbd> Rectangle</div>
          <div><kbd className="bg-gray-200 px-1 rounded">O</kbd> Ellipse</div>
          <div><kbd className="bg-gray-200 px-1 rounded">Ctrl+Z</kbd> Undo</div>
          <div><kbd className="bg-gray-200 px-1 rounded">Ctrl+Wheel</kbd> Zoom</div>
        </div>
      </div>
    </div>
  );
}
