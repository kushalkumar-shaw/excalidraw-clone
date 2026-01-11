'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Stage, Layer, Transformer } from 'react-konva';
import { useCanvasStore, commitToHistory } from '@/lib/store';
import { ShapeRenderer } from './ShapeRenderer';
import { createShape, findShapeAtPoint } from '@/lib/shapes';
import { Shape } from '@/lib/types';
import Konva from 'konva';

interface CanvasProps {
  width: number;
  height: number;
}

export const Canvas: React.FC<CanvasProps> = ({ width, height }) => {
  const stageRef = useRef<Konva.Stage>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentShape, setCurrentShape] = useState<Shape | null>(null);

  const {
    shapes,
    selectedIds,
    tool,
    viewport,
    addShape,
    updateShape,
    setSelectedIds,
    setViewport,
  } = useCanvasStore();

  // Update transformer when selection changes
  useEffect(() => {
    if (transformerRef.current && stageRef.current) {
      const selectedNodes = selectedIds
        .map((id) => stageRef.current?.findOne(`#${id}`))
        .filter(Boolean) as Konva.Node[];

      transformerRef.current.nodes(selectedNodes);
      transformerRef.current.getLayer()?.batchDraw();
    }
  }, [selectedIds, shapes]);

  const getPointerPosition = () => {
    const stage = stageRef.current;
    if (!stage) return null;

    const pos = stage.getPointerPosition();
    if (!pos) return null;

    // Adjust for viewport offset and zoom
    return {
      x: (pos.x - viewport.x) / viewport.zoom,
      y: (pos.y - viewport.y) / viewport.zoom,
    };
  };

  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    // Prevent drawing when clicking on shapes
    if (e.target !== stageRef.current) {
      return;
    }

    const pos = getPointerPosition();
    if (!pos) return;

    // Select tool - find and select shape
    if (tool === 'select') {
      const clickedShape = findShapeAtPoint(pos, shapes);
      if (clickedShape) {
        setSelectedIds([clickedShape.id]);
      } else {
        setSelectedIds([]);
      }
      return;
    }

    // Pan tool - handled by wheel/drag
    if (tool === 'pan') {
      return;
    }

    // Start drawing
    setIsDrawing(true);

    const newShape = createShape(tool, pos.x, pos.y);

    if (tool === 'pencil') {
      newShape.points = [0, 0];
    } else if (tool === 'arrow') {
      newShape.points = [0, 0, 0, 0];
    }

    setCurrentShape(newShape);
  };

  const handleMouseMove = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!isDrawing || !currentShape) return;

    const pos = getPointerPosition();
    if (!pos) return;

    const dx = pos.x - currentShape.x;
    const dy = pos.y - currentShape.y;

    if (tool === 'pencil') {
      // Add points to the line
      const newPoints = [...(currentShape.points || []), dx, dy];
      setCurrentShape({ ...currentShape, points: newPoints });
    } else if (tool === 'arrow') {
      // Update arrow end point
      setCurrentShape({
        ...currentShape,
        points: [0, 0, dx, dy],
      });
    } else {
      // Update width and height for rect, ellipse, text
      setCurrentShape({
        ...currentShape,
        width: Math.abs(dx),
        height: Math.abs(dy),
        x: dx < 0 ? pos.x : currentShape.x,
        y: dy < 0 ? pos.y : currentShape.y,
      });
    }
  };

  const handleMouseUp = () => {
    if (!isDrawing || !currentShape) return;

    setIsDrawing(false);

    // Only add shape if it has meaningful dimensions
    if (tool === 'pencil') {
      if (currentShape.points && currentShape.points.length > 2) {
        addShape(currentShape);
      }
    } else if (tool === 'arrow') {
      if (currentShape.points && currentShape.points.length === 4) {
        addShape(currentShape);
      }
    } else if (tool === 'text') {
      // For text, add immediately and let user type
      const textShape = { ...currentShape, text: 'Double-click to edit', width: 200 };
      addShape(textShape);
    } else {
      if ((currentShape.width || 0) > 5 && (currentShape.height || 0) > 5) {
        addShape(currentShape);
      }
    }

    setCurrentShape(null);
  };

  const handleShapeClick = (shapeId: string) => {
    if (tool === 'select') {
      setSelectedIds([shapeId]);
    }
  };

  const handleDragEnd = (shapeId: string, e: any) => {
    const node = e.target;
    updateShape(shapeId, {
      x: node.x(),
      y: node.y(),
    });
    commitToHistory();
  };

  const handleTransformEnd = (shapeId: string, patch: Partial<Shape>) => {
    updateShape(shapeId, patch);
    commitToHistory();
  };

  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();

    const stage = stageRef.current;
    if (!stage) return;

    // Zoom with Ctrl/Cmd + wheel
    if (e.evt.ctrlKey || e.evt.metaKey) {
      const oldScale = viewport.zoom;
      const pointer = stage.getPointerPosition();
      if (!pointer) return;

      const mousePointTo = {
        x: (pointer.x - viewport.x) / oldScale,
        y: (pointer.y - viewport.y) / oldScale,
      };

      const scaleBy = 1.05;
      const newScale = e.evt.deltaY > 0 ? oldScale / scaleBy : oldScale * scaleBy;

      // Clamp zoom
      const clampedScale = Math.max(0.1, Math.min(5, newScale));

      setViewport({
        zoom: clampedScale,
        x: pointer.x - mousePointTo.x * clampedScale,
        y: pointer.y - mousePointTo.y * clampedScale,
      });
    }
  };

  // Render all shapes plus current drawing shape
  const allShapes = [...shapes, ...(currentShape ? [currentShape] : [])];

  return (
    <Stage
      ref={stageRef}
      width={width}
      height={height}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      scaleX={viewport.zoom}
      scaleY={viewport.zoom}
      x={viewport.x}
      y={viewport.y}
      className="border border-gray-300"
    >
      {/* Grid Layer */}
      <Layer>
        {/* Grid can be added here if needed */}
      </Layer>

      {/* Shape Layer */}
      <Layer>
        {allShapes.map((shape) => (
          <ShapeRenderer
            key={shape.id}
            shape={shape}
            isSelected={selectedIds.includes(shape.id)}
            onSelect={() => handleShapeClick(shape.id)}
            onDragEnd={(e) => handleDragEnd(shape.id, e)}
            onChange={(patch) => handleTransformEnd(shape.id, patch)}
          />
        ))}

        {/* Transformer for selected shapes */}
        {tool === 'select' && <Transformer ref={transformerRef} />}
      </Layer>
    </Stage>
  );
};
