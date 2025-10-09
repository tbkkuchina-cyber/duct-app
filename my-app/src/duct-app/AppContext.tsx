'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { DuctPart, StraightDuct } from './objects'; // Assuming objects.js is in the same directory

// Define the shape of our application's state
interface AppState {
  objects: DuctPart[];
  isPaletteOpen: boolean;
}

// Define the shape of the context value
interface AppContextType {
  state: AppState;
  setObjects: (objects: DuctPart[]) => void;
  togglePalette: () => void;
}

// Create the context with a default value
const AppContext = createContext<AppContextType | undefined>(undefined);

// Create a provider component
export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [objects, setObjects] = useState<DuctPart[]>([]);
  const [isPaletteOpen, setIsPaletteOpen] = useState(true);

  const togglePalette = () => {
    setIsPaletteOpen(prev => !prev);
  };

  const state: AppState = {
    objects,
    isPaletteOpen,
  };

  const value: AppContextType = {
    state,
    setObjects,
    togglePalette,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// Create a custom hook to use the context easily
export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
