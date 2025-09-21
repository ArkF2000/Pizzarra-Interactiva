const pizarra = document.getElementById('pizarra');
const ctx = pizarra.getContext('2d');

const colorPicker = document.getElementById('color');
const lineWidthInput = document.getElementById('lineWidth');
const eraseBtn = document.getElementById('erase-btn');
const saveBtn = document.getElementById('save-btn');
const undoBtn = document.getElementById('undo-btn');
const redoBtn = document.getElementById('redo-btn');
const drawBtn = document.getElementById('draw-btn');
const circleBtn = document.getElementById('circle-btn');
const rectBtn = document.getElementById('rect-btn');

let isDrawing = false;
let lastX = 0;
let lastY = 0;

let history = [];
let historyIndex = -1;

let currentTool = 'draw';
let startShapeX, startShapeY;

// Ajustar el tamaño del canvas y guardar el estado inicial
window.addEventListener('load', () => {
    pizarra.width = window.innerWidth * 0.8;
    pizarra.height = window.innerHeight * 0.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    drawBackground(); // Dibuja el fondo blanco al inicio
    saveState();
});

// Eventos de mouse para dibujar y previsualizar
pizarra.addEventListener('mousedown', startAction);
pizarra.addEventListener('mouseup', stopAction);
pizarra.addEventListener('mouseout', stopAction);
pizarra.addEventListener('mousemove', handleMove);

// Eventos táctiles para dispositivos móviles
pizarra.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    startAction(touch);
});
pizarra.addEventListener('touchend', stopAction);
pizarra.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleMove(touch);
});

function drawBackground() {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, pizarra.width, pizarra.height);
}

function startAction(e) {
    isDrawing = true;
    lastX = e.offsetX || e.clientX - pizarra.getBoundingClientRect().left;
    lastY = e.offsetY || e.clientY - pizarra.getBoundingClientRect().top;
    
    if (currentTool !== 'draw') {
        startShapeX = lastX;
        startShapeY = lastY;
    }
}

function stopAction() {
    if (!isDrawing) return;
    
    if (currentTool !== 'draw') {
        drawShape(lastX, lastY); // Dibuja la forma final
    }
    
    isDrawing = false;
    saveState();
}

function handleMove(e) {
    if (!isDrawing) return;
    
    const x = e.offsetX || e.clientX - pizarra.getBoundingClientRect().left;
    const y = e.offsetY || e.clientY - pizarra.getBoundingClientRect().top;

    if (currentTool === 'draw') {
        draw(x, y);
    } else {
        restoreState(historyIndex, true);
        drawShape(x, y);
    }
    
    lastX = x;
    lastY = y;
}

function draw(x, y) {
    ctx.strokeStyle = colorPicker.value;
    ctx.lineWidth = lineWidthInput.value;
    
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);
    ctx.stroke();
}

function drawShape(endX, endY) {
    ctx.strokeStyle = colorPicker.value;
    ctx.lineWidth = lineWidthInput.value;
    
    ctx.beginPath();
    if (currentTool === 'circle') {
        const radius = Math.sqrt(Math.pow(endX - startShapeX, 2) + Math.pow(endY - startShapeY, 2));
        ctx.arc(startShapeX, startShapeY, radius, 0, 2 * Math.PI);
    } else if (currentTool === 'rect') {
        const width = endX - startShapeX;
        const height = endY - startShapeY;
        ctx.rect(startShapeX, startShapeY, width, height);
    }
    
    ctx.stroke();
}

// Funcionalidad de deshacer y rehacer
function saveState() {
    if (historyIndex < history.length - 1) {
        history = history.slice(0, historyIndex + 1);
    }
    const dataURL = pizarra.toDataURL();
    history.push(dataURL);
    historyIndex = history.length - 1;
    updateButtons();
}

function restoreState(index, isTemporary = false) {
    const img = new Image();
    img.onload = () => {
        ctx.clearRect(0, 0, pizarra.width, pizarra.height);
        drawBackground(); // Dibuja el fondo antes de restaurar la imagen
        ctx.drawImage(img, 0, 0);
        if (!isTemporary) {
            updateButtons();
        }
    };
    img.src = history[index];
}

undoBtn.addEventListener('click', () => {
    if (historyIndex > 0) {
        historyIndex--;
        restoreState(historyIndex);
    }
});

redoBtn.addEventListener('click', () => {
    if (historyIndex < history.length - 1) {
        historyIndex++;
        restoreState(historyIndex);
    }
});

// Atajos de teclado: Ctrl+Z para deshacer y Ctrl+Y para rehacer
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'z') {
        e.preventDefault();
        undoBtn.click();
    }
    if (e.ctrlKey && e.key === 'y') {
        e.preventDefault();
        redoBtn.click();
    }
});

function updateButtons() {
    undoBtn.disabled = historyIndex <= 0;
    redoBtn.disabled = historyIndex >= history.length - 1;
}

// Botones de herramientas
eraseBtn.addEventListener('click', () => {
    ctx.clearRect(0, 0, pizarra.width, pizarra.height);
    drawBackground(); // Dibuja el fondo después de borrar
    saveState();
});

saveBtn.addEventListener('click', () => {
    const dataURL = pizarra.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataURL;
    link.download = 'mi-dibujo.png';
    link.click();
});

drawBtn.addEventListener('click', () => {
    currentTool = 'draw';
});

circleBtn.addEventListener('click', () => {
    currentTool = 'circle';
});

rectBtn.addEventListener('click', () => {
    currentTool = 'rect';
});