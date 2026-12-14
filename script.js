const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const colorPicker = document.getElementById('colorPicker');
const thicknessInput = document.getElementById('thickness');
const thicknessValue = document.getElementById('thicknessValue');
const toolButtons = document.querySelectorAll('.tool-btn');
const clearBtn = document.getElementById('clearBtn');
const saveBtn = document.getElementById('saveBtn');

let isDrawing = false;
let currentTool = 'brush';
let startX = 0;
let startY = 0;
let lastX = 0;
let lastY = 0;
let snapshot = null;

// Начальные настройки кисти
ctx.lineCap = 'round';
ctx.lineJoin = 'round';
ctx.strokeStyle = colorPicker.value;
ctx.lineWidth = thicknessInput.value;

// Получение координат курсора внутри холста
function getMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
}

// Смена цвета
colorPicker.addEventListener('input', (e) => {
    ctx.strokeStyle = e.target.value;
});

// Смена толщины
thicknessInput.addEventListener('input', (e) => {
    const size = e.target.value;
    ctx.lineWidth = size;
    thicknessValue.textContent = size;
});

// Переключение инструментов
toolButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        document.querySelector('.tool-btn.active').classList.remove('active');
        btn.classList.add('active');
        currentTool = btn.dataset.tool;
    });
});

// Начало рисования (левый клик мыши)
canvas.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;

    isDrawing = true;
    const pos = getMousePos(e);
    startX = pos.x;
    startY = pos.y;
    lastX = pos.x;
    lastY = pos.y;

    // Настраиваем режим наложения (ластик или обычное рисование)
    if (currentTool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
    } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = colorPicker.value;
    }

    // Сохраняем снимок холста для предпросмотра фигур
    snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
});

// Процесс рисования
canvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;
    const pos = getMousePos(e);

    if (currentTool === 'brush' || currentTool === 'eraser') {
        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
        lastX = pos.x;
        lastY = pos.y;
    } else if (currentTool === 'rect') {
        ctx.putImageData(snapshot, 0, 0);
        ctx.strokeRect(startX, startY, pos.x - startX, pos.y - startY);
    } else if (currentTool === 'circle') {
        ctx.putImageData(snapshot, 0, 0);
        const cx = (startX + pos.x) / 2;
        const cy = (startY + pos.y) / 2;
        const rx = Math.abs(pos.x - startX) / 2;
        const ry = Math.abs(pos.y - startY) / 2;

        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
    }
});

// Завершение рисования
canvas.addEventListener('mouseup', () => {
    isDrawing = false;
    ctx.globalCompositeOperation = 'source-over';
});

canvas.addEventListener('mouseleave', () => {
    isDrawing = false;
    ctx.globalCompositeOperation = 'source-over';
});

// Очистка холста
clearBtn.addEventListener('click', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
});

// Сохранение в PNG с белым фоном
saveBtn.addEventListener('click', () => {
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;

    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.fillStyle = '#ffffff';
    tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
    tempCtx.drawImage(canvas, 0, 0);

    const dataURL = tempCanvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = 'my-drawing.png';
    link.href = dataURL;
    link.click();
});
