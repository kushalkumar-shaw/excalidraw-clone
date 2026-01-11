'use client';

import React from 'react';
import { Line, Rect, Ellipse, Text as KonvaText, Arrow } from 'react-konva';
import { Shape } from '@/lib/types';

interface ShapeRendererProps {
  shape: Shape;
  isSelected?: boolean;
  onSelect?: () => void;
  onDragEnd?: (e: any) => void;
  onChange?: (patch: Partial<Shape>) => void;
}

export const ShapeRenderer: React.FC<ShapeRendererProps> = ({
  shape,
  isSelected = false,
  onSelect,
  onDragEnd,
  onChange,
}) => {
  const commonProps = {
    id: shape.id,
    draggable: isSelected,
    onClick: onSelect,
    onTap: onSelect,
    onDragEnd: (e: any) => {
      if (onDragEnd) {
        onDragEnd(e);
      }
    },
    onTransformEnd: (e: any) => {
      const node = e.target;
      const scaleX = node.scaleX();
      const scaleY = node.scaleY();

      // Reset scale
      node.scaleX(1);
      node.scaleY(1);

      if (onChange) {
        onChange({
          x: node.x(),
          y: node.y(),
          width: Math.max(5, node.width() * scaleX),
          height: Math.max(5, node.height() * scaleY),
          rotation: node.rotation(),
        });
      }
    },
  };

  switch (shape.type) {
    case 'pencil':
      if (!shape.points || shape.points.length === 0) return null;
      return (
        <Line
          {...commonProps}
          x={shape.x}
          y={shape.y}
          points={shape.points}
          stroke={shape.stroke}
          strokeWidth={shape.strokeWidth}
          tension={0.5}
          lineCap="round"
          lineJoin="round"
          rotation={shape.rotation}
        />
      );

    case 'rect':
      return (
        <Rect
          {...commonProps}
          x={shape.x}
          y={shape.y}
          width={shape.width || 0}
          height={shape.height || 0}
          stroke={shape.stroke}
          strokeWidth={shape.strokeWidth}
          fill={shape.fill}
          rotation={shape.rotation}
        />
      );

    case 'ellipse':
      return (
        <Ellipse
          {...commonProps}
          x={shape.x + (shape.width || 0) / 2}
          y={shape.y + (shape.height || 0) / 2}
          radiusX={(shape.width || 0) / 2}
          radiusY={(shape.height || 0) / 2}
          stroke={shape.stroke}
          strokeWidth={shape.strokeWidth}
          fill={shape.fill}
          rotation={shape.rotation}
        />
      );

    case 'arrow':
      if (!shape.points || shape.points.length < 4) return null;
      return (
        <Arrow
          {...commonProps}
          x={shape.x}
          y={shape.y}
          points={shape.points}
          stroke={shape.stroke}
          strokeWidth={shape.strokeWidth}
          fill={shape.stroke}
          pointerLength={10}
          pointerWidth={10}
          rotation={shape.rotation}
        />
      );

    case 'text':
      return (
        <KonvaText
          {...commonProps}
          x={shape.x}
          y={shape.y}
          text={shape.text || ''}
          fontSize={20}
          fill={shape.stroke}
          width={shape.width || 200}
          rotation={shape.rotation}
        />
      );

    default:
      return null;
  }
};
