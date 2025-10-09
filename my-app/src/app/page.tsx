'use client';

import React, { createContext, useContext, useState, useEffect, useRef, ReactNode, useCallback } from 'react';

// =================================================================================
// 1. OBJECT DEFINITIONS
// =================================================================================
class DuctPart {
    id: number;
    x: number;
    y: number;
    rotation: number;
    diameter: number;
    type: string;

    constructor(x: number, y: number, options: any = {}) {
        this.id = -1; // Will be assigned by the state context
        this.x = x;
        this.y = y;
        this.rotation = options.rotation || 0;
        this.diameter = options.diameter || 100;
        this.type = 'DuctPart';
    }

    isPointInside(px: number, py: number): boolean {
        return false; // Base implementation
    }
}

class StraightDuct extends DuctPart {
    length: number;
    constructor(x: number, y: number, options: any = {}) {
        super(x, y, options);
        this.type = 'StraightDuct';
        this.length = options.length === undefined ? 400 : options.length;
    }

    isPointInside(px: number, py: number): boolean {
        const dx = px - this.x;
        const dy = py - this.y;
        const rad = -this.rotation * Math.PI / 180;
        const localX = dx * Math.cos(rad) - dy * Math.sin(rad);
        const localY = dx * Math.sin(rad) + dy * Math.cos(rad);
        return Math.abs(localX) <= this.length / 2 && Math.abs(localY) <= this.diameter / 2;
    }
}

// =================================================================================
// 2. STATE & CONTEXT
// =================================================================================
interface AppState {
  objects: DuctPart[];
  isPaletteOpen: boolean;
  camera: { x: number; y: number; zoom: number; };
}

interface AppContextType {
  state: AppState;
  addObject: (newObject: DuctPart) => void;
  updateObjectPosition: (objectId: number, dx: number, dy: number) => void;
  togglePalette: () => void;
  panCamera: (dx: number, dy: number) => void;
  zoomCamera: (delta: number, mousePos: {x: number, y: number}) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const AppProvider = ({ children }: { children: ReactNode }) => {
  const [objects, setObjects] = useState<DuctPart[]>([]);
  const [isPaletteOpen, setIsPaletteOpen] = useState(true);
  const [camera, setCamera] = useState({ x: 0, y: 0, zoom: 1 });
  const [nextId, setNextId] = useState(0);

  const addObject = (obj: DuctPart) => {
    obj.id = nextId;
    setObjects(prev => [...prev, obj]);
    setNextId(prev => prev + 1);
  };

  const updateObjectPosition = (objectId: number, dx: number, dy: number) => {
    setObjects(prev => prev.map(obj => {
        if (obj.id === objectId) {
            // Mutate the object directly to preserve its class instance (prototype)
            obj.x += dx;
            obj.y += dy;
            return obj;
        }
        return obj;
    }));
  };

  const togglePalette = () => setIsPaletteOpen(prev => !prev);

  const panCamera = (dx: number, dy: number) => {
    setCamera(prev => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
  };

  const zoomCamera = (delta: number, mousePos: {x: number, y: number}) => {
    const zoomIntensity = 0.1;
    const normalizedDelta = Math.sign(delta);
    const zoomFactor = Math.exp(normalizedDelta * zoomIntensity);
    
    setCamera(prev => {
        const newZoom = Math.max(0.1, Math.min(prev.zoom / zoomFactor, 10));
        const worldX_before = (mousePos.x - prev.x) / prev.zoom;
        const worldY_before = (mousePos.y - prev.y) / prev.zoom;
        const newX = mousePos.x - worldX_before * newZoom;
        const newY = mousePos.y - worldY_before * newZoom;
        return { x: newX, y: newY, zoom: newZoom };
    });
  };

  const state: AppState = { objects, isPaletteOpen, camera };
  const value: AppContextType = { state, addObject, updateObjectPosition, togglePalette, panCamera, zoomCamera };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

// =================================================================================
// 3. UI COMPONENTS
// =================================================================================
const Toolbar = () => {
  const { togglePalette } = useAppContext();
  return (
    <header className="bg-white/80 backdrop-blur-sm shadow-md p-2 flex items-center z-10">
      <button onClick={togglePalette} title="パレット開閉" className="p-2 rounded-md hover:bg-gray-200">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/></svg>
      </button>
    </header>
  );
};

const Palette = () => {
  const { addObject } = useAppContext();
  const [diameter, setDiameter] = useState(100);

  const handleAddDuct = () => {
    const newDuct = new StraightDuct(0, 0, { diameter: diameter, length: 300 });
    addObject(newDuct);
  };

  return (
    <aside className="w-full md:w-64 bg-white shadow-lg p-4 order-first md:order-last">
      <h2 className="font-bold text-lg mb-4">部品パレット</h2>
      <div className="space-y-2">
        <div>
          <label htmlFor="diameter-input" className="block text-sm font-medium text-gray-700">直径 (mm)</label>
          <input 
            type="number" 
            id="diameter-input"
            value={diameter}
            onChange={(e) => setDiameter(parseInt(e.target.value, 10) || 0)}
            className="w-full p-2 mt-1 border rounded-md"
            step="25"
          />
        </div>
        <button 
          onClick={handleAddDuct}
          className="w-full bg-indigo-600 text-white font-semibold py-2 px-4 rounded-md hover:bg-indigo-700 transition-colors"
        >
          直管を追加
        </button>
      </div>
    </aside>
  );
};

const CanvasArea = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { state, addObject, panCamera, zoomCamera, updateObjectPosition } = useAppContext();
    const { objects, camera } = state;
    const interactionState = useRef({ mode: 'none', target: null as DuctPart | null, startX: 0, startY: 0 }).current;

    const getMousePos = useCallback((e: MouseEvent) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }, []);

    const screenToWorld = useCallback((screenPos: {x: number, y: number}) => {
        return {
            x: (screenPos.x - camera.x) / camera.zoom,
            y: (screenPos.y - camera.y) / camera.zoom
        };
    }, [camera]);

    // Drawing Effect
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.save();
        ctx.translate(camera.x, camera.y);
        ctx.scale(camera.zoom, camera.zoom);

        objects.forEach(obj => {
            ctx.fillStyle = '#1d4ed8';
            ctx.strokeStyle = '#1e3a8a';
            if (obj.type === 'StraightDuct') {
                 ctx.fillRect(obj.x - obj.length / 2, obj.y - obj.diameter / 2, obj.length, obj.diameter);
                 ctx.strokeRect(obj.x - obj.length / 2, obj.y - obj.diameter / 2, obj.length, obj.diameter);
            }
        });
        ctx.restore();
    }, [objects, camera]);

    // Mouse Event Handlers
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const handleMouseDown = (e: MouseEvent) => {
            const screenPos = getMousePos(e);
            const worldPos = screenToWorld(screenPos);

            const target = objects.slice().reverse().find(obj => obj.isPointInside(worldPos.x, worldPos.y));

            if (target) {
                interactionState.mode = 'drag';
                interactionState.target = target;
            } else {
                interactionState.mode = 'pan';
            }
            interactionState.startX = e.clientX;
            interactionState.startY = e.clientY;
        };

        const handleMouseUp = () => {
            interactionState.mode = 'none';
            interactionState.target = null;
        };

        const handleMouseMove = (e: MouseEvent) => {
            if (interactionState.mode === 'none') return;

            const dx = e.clientX - interactionState.startX;
            const dy = e.clientY - interactionState.startY;

            if (interactionState.mode === 'pan') {
                panCamera(dx, dy);
            } else if (interactionState.mode === 'drag' && interactionState.target) {
                updateObjectPosition(interactionState.target.id, dx / camera.zoom, dy / camera.zoom);
            }

            interactionState.startX = e.clientX;
            interactionState.startY = e.clientY;
        };

        const handleWheel = (e: WheelEvent) => {
            e.preventDefault();
            const screenPos = getMousePos(e);
            zoomCamera(e.deltaY, screenPos);
        };

        canvas.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('mouseup', handleMouseUp);
        canvas.addEventListener('mousemove', handleMouseMove);
        canvas.addEventListener('wheel', handleWheel);

        return () => {
            canvas.removeEventListener('mousedown', handleMouseDown);
            window.removeEventListener('mouseup', handleMouseUp);
            canvas.removeEventListener('mousemove', handleMouseMove);
            canvas.removeEventListener('wheel', handleWheel);
        };
    }, [camera.zoom, getMousePos, screenToWorld, panCamera, zoomCamera, updateObjectPosition, objects, interactionState]);

    return (
        <div className="flex-1 bg-gray-200 relative overflow-hidden min-h-0">
            <canvas ref={canvasRef} className="w-full h-full"></canvas>
        </div>
    );
};

// =================================================================================
// 4. MAIN PAGE EXPORT
// =================================================================================
const PageContent = () => {
  const { state } = useAppContext();
  return (
    <div className="flex flex-col md:flex-row w-screen h-screen overflow-hidden">
      <main className="flex-1 flex flex-col relative">
        <Toolbar />
        <CanvasArea />
      </main>
      {state.isPaletteOpen && <Palette />}
    </div>
  );
}

const Page = () => (
  <AppProvider>
    <PageContent />
  </AppProvider>
);

export default Page;