'use client';

import React from 'react';
import { useCanvasStore } from '@/lib/store';
import { ToolType } from '@/lib/types';

interface ToolButtonProps {
  tool: ToolType;
  icon: string;
  label: string;
  shortcut?: string;
  isActive: boolean;
  onClick: () => void;
}

const ToolButton: React.FC<ToolButtonProps> = ({
  icon,
  label,
  shortcut,
  isActive,
  onClick,
}) => {
  return (
    <button
      onClick={onClick}
      className={`
        flex flex-col items-center justify-center p-3 rounded-lg
        transition-all duration-200 min-w-[60px]
        ${
          isActive
            ? 'bg-blue-500 text-white shadow-md'
            : 'bg-white text-gray-700 hover:bg-gray-100'
        }
      `}
      title={`${label}${shortcut ? ` (${shortcut})` : ''}`}
    >
      <span className="text-2xl mb-1">{icon}</span>
      <span className="text-xs font-medium">{label}</span>
      {shortcut && (
        <span className="text-[10px] opacity-60 mt-0.5">{shortcut}</span>
      )}
    </button>
  );
};

export const Toolbar: React.FC = () => {
  const { tool, setTool, undo, redo, clearCanvas } = useCanvasStore();

  const tools: Array<{
    tool: ToolType;
    icon: string;
    label: string;
    shortcut?: string;
  }> = [
    { tool: 'select', icon: '⌖', label: 'Select', shortcut: 'V' },
    { tool: 'pencil', icon: '✎', label: 'Pencil', shortcut: 'P' },
    { tool: 'rect', icon: '▭', label: 'Rectangle', shortcut: 'R' },
    { tool: 'ellipse', icon: '○', label: 'Ellipse', shortcut: 'O' },
    { tool: 'arrow', icon: '→', label: 'Arrow', shortcut: 'A' },
    { tool: 'text', icon: 'T', label: 'Text', shortcut: 'T' },
    { tool: 'pan', icon: '✋', label: 'Pan', shortcut: 'Space' },
  ];

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-10">
      <div className="bg-white shadow-lg rounded-xl border border-gray-200 p-3">
        <div className="flex items-center gap-2">
          {/* Drawing Tools */}
          <div className="flex gap-1">
            {tools.map((t) => (
              <ToolButton
                key={t.tool}
                tool={t.tool}
                icon={t.icon}
                label={t.label}
                shortcut={t.shortcut}
                isActive={tool === t.tool}
                onClick={() => setTool(t.tool)}
              />
            ))}
          </div>

          {/* Separator */}
          <div className="w-px h-12 bg-gray-300 mx-1" />

          {/* Action Buttons */}
          <div className="flex gap-1">
            <button
              onClick={undo}
              className="flex flex-col items-center justify-center p-3 rounded-lg
                bg-white text-gray-700 hover:bg-gray-100 transition-all min-w-[60px]"
              title="Undo (Ctrl+Z)"
            >
              <span className="text-2xl mb-1">↶</span>
              <span className="text-xs font-medium">Undo</span>
              <span className="text-[10px] opacity-60 mt-0.5">Ctrl+Z</span>
            </button>

            <button
              onClick={redo}
              className="flex flex-col items-center justify-center p-3 rounded-lg
                bg-white text-gray-700 hover:bg-gray-100 transition-all min-w-[60px]"
              title="Redo (Ctrl+Shift+Z)"
            >
              <span className="text-2xl mb-1">↷</span>
              <span className="text-xs font-medium">Redo</span>
              <span className="text-[10px] opacity-60 mt-0.5">Ctrl+Y</span>
            </button>

            <button
              onClick={() => {
                if (confirm('Clear the entire canvas?')) {
                  clearCanvas();
                }
              }}
              className="flex flex-col items-center justify-center p-3 rounded-lg
                bg-white text-red-600 hover:bg-red-50 transition-all min-w-[60px]"
              title="Clear Canvas"
            >
              <span className="text-2xl mb-1">🗑</span>
              <span className="text-xs font-medium">Clear</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
