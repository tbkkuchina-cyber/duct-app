import { addObject } from './state.js';
import { createDuctPart } from './objects.js';
import { initCanvas, resizeCanvas } from './canvas.js';

function initializeApp(canvasElement) {
    console.log("Initializing New World Engine with Debounce...");
    
    initCanvas(canvasElement);
    
    // Perform initial resize
    resizeCanvas();

    // Add a sample duct to the state
    const initialDuct = createDuctPart('StraightDuct', canvasElement.width / 2, canvasElement.height / 2, { length: 300, diameter: 100 });
    addObject(initialDuct);

    // --- Debounced Resize Handler ---
    let resizeTimeout;
    const debouncedResize = () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            resizeCanvas();
        }, 100); // Wait 100ms after the last resize event
    };
    window.addEventListener('resize', debouncedResize);

    // Other event listeners (mousedown, etc.) will be attached here later
}

export { initializeApp };