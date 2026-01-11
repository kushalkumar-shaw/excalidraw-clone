'use client';

import React, { useRef } from 'react';
import { useCanvasStore } from '@/lib/store';
import { CanvasData } from '@/lib/types';

export const ExportPanel: React.FC = () => {
  const { exportCanvas, loadCanvas } = useCanvasStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportPNG = () => {
    // Get the Konva stage from the DOM
    const canvas = document.querySelector('canvas');
    if (!canvas) {
      alert('Canvas not found');
      return;
    }

    try {
      const uri = canvas.toDataURL('image/png', 2);
      const link = document.createElement('a');
      link.download = `sketchboard-${Date.now()}.png`;
      link.href = uri;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Failed to export PNG:', error);
      alert('Failed to export PNG');
    }
  };

  const handleExportJSON = () => {
    try {
      const data = exportCanvas();
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `sketchboard-${Date.now()}.json`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export JSON:', error);
      alert('Failed to export JSON');
    }
  };

  const handleImportJSON = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = event.target?.result as string;
        const data: CanvasData = JSON.parse(json);

        // Validate structure
        if (!data.version || !Array.isArray(data.shapes)) {
          throw new Error('Invalid file format');
        }

        if (
          confirm(
            'This will replace your current canvas. Continue?'
          )
        ) {
          loadCanvas(data);
        }
      } catch (error) {
        console.error('Failed to import JSON:', error);
        alert('Failed to import file. Please check the file format.');
      }
    };

    reader.readAsText(file);
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-10">
      <div className="bg-white shadow-lg rounded-xl border border-gray-200 p-3">
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-gray-700 mb-1">Export</h3>
          
          <button
            onClick={handleExportPNG}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600
              transition-colors text-sm font-medium"
          >
            📸 Export PNG
          </button>

          <button
            onClick={handleExportJSON}
            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600
              transition-colors text-sm font-medium"
          >
            💾 Export JSON
          </button>

          <div className="h-px bg-gray-300 my-1" />

          <button
            onClick={handleImportJSON}
            className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600
              transition-colors text-sm font-medium"
          >
            📂 Import JSON
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
};
