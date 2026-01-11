'use client';

import { useEffect } from 'react';
import { useCanvasStore } from '@/lib/store';

export const useKeyboardShortcuts = () => {
  const { tool, setTool, undo, redo, removeShape, selectedIds } = useCanvasStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      const ctrl = e.ctrlKey || e.metaKey;
      const shift = e.shiftKey;

      // Undo / Redo
      if (ctrl && !shift && key === 'z') {
        e.preventDefault();
        undo();
        return;
      }

      if ((ctrl && shift && key === 'z') || (ctrl && key === 'y')) {
        e.preventDefault();
        redo();
        return;
      }

      // Delete selected shapes
      if ((key === 'delete' || key === 'backspace') && selectedIds.length > 0) {
        e.preventDefault();
        selectedIds.forEach((id) => removeShape(id));
        return;
      }

      // Tool shortcuts (only when not holding modifiers)
      if (!ctrl && !shift) {
        switch (key) {
          case 'v':
            e.preventDefault();
            setTool('select');
            break;
          case 'p':
            e.preventDefault();
            setTool('pencil');
            break;
          case 'r':
            e.preventDefault();
            setTool('rect');
            break;
          case 'o':
            e.preventDefault();
            setTool('ellipse');
            break;
          case 'a':
            e.preventDefault();
            setTool('arrow');
            break;
          case 't':
            e.preventDefault();
            setTool('text');
            break;
          case ' ':
            e.preventDefault();
            setTool('pan');
            break;
        }
      }
    };

    // Handle spacebar for pan tool
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ' && tool === 'pan') {
        setTool('select');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [tool, setTool, undo, redo, removeShape, selectedIds]);
};
