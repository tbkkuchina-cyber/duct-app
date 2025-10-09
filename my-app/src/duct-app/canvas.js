import { getObjects, camera } from './state.js';

let ctx = null;
let canvas = null;

function initCanvas(canvasElement) {
    canvas = canvasElement;
    ctx = canvas.getContext('2d');
    if (!ctx) {
        console.error("Failed to get canvas context");
        return;
    }
    // Start the perpetual render loop
    requestAnimationFrame(draw);
}

function resizeCanvas() {
    if (!canvas || !canvas.parentElement) return;
    // Check if size is different to avoid unnecessary resizing
    if (canvas.width !== canvas.parentElement.clientWidth || canvas.height !== canvas.parentElement.clientHeight) {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
        console.log(`Canvas resized to: ${canvas.width}x${canvas.height}`);
    }
}

function draw() {
    if (!ctx || !canvas) {
        requestAnimationFrame(draw);
        return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const objects = getObjects();

    objects.forEach(obj => {
        drawDuctPart(obj);
    });

    requestAnimationFrame(draw);
}

function drawDuctPart(obj) {
    if (!ctx) return;
    ctx.fillStyle = '#3b82f6';
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 2;

    if (obj.type === 'StraightDuct') {
        const { x, y, length, diameter } = obj;
        ctx.beginPath();
        ctx.rect(x - length / 2, y - diameter / 2, length, diameter);
        ctx.fill();
        ctx.stroke();
    }
}

export { initCanvas, resizeCanvas };