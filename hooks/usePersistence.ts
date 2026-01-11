'use client';

import { useEffect } from 'react';
import { useCanvasStore, saveToLocalStorage, loadFromLocalStorage } from '@/lib/store';

export const usePersistence = () => {
  const shapes = useCanvasStore((state) => state.shapes);

  // Load on mount
  useEffect(() => {
    loadFromLocalStorage();
  }, []);

  // Save on shapes change (debounced)
  useEffect(() => {
    const timer = setTimeout(() => {
      saveToLocalStorage();
    }, 1000); // Save 1 second after last change

    return () => clearTimeout(timer);
  }, [shapes]);
};
