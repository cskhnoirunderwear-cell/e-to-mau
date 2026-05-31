const paletteColors = [
  "#f94144", "#f3722c", "#f9c74f", "#90be6d", "#43aa8b", "#4d96ff",
  "#845ec2", "#ff6fb1", "#a1dffb", "#b8f25f", "#ffffff", "#6f4e37"
];

const templates = [
  { name: "Meo con", draw: drawCat },
  { name: "Cau vong", draw: drawRainbow },
  { name: "Ten lua", draw: drawRocket },
  { name: "Lau dai", draw: drawCastle },
  { name: "Ca vang", draw: drawFish },
  { name: "Bong bay", draw: drawBalloons },
  { name: "O to", draw: drawCar },
  { name: "Kem ngon", draw: drawIceCream },
  { name: "Hoa vuon", draw: drawFlower },
  { name: "Nha nho", draw: drawHouse },
  { name: "Thuyen buom", draw: drawBoat },
  { name: "Sao bien", draw: drawStarfish },
  { name: "Khung long", draw: drawDino },
  { name: "May bay", draw: drawPlane },
  { name: "Cupcake", draw: drawCupcake },
  { name: "Mat troi", draw: drawSun }
];

const paintCanvas = document.querySelector("#paintCanvas");
const outlineCanvas = document.querySelector("#outlineCanvas");
const paintCtx = paintCanvas.getContext("2d", { willReadFrequently: true });
const outlineCtx = outlineCanvas.getContext("2d");
const palette = document.querySelector("#palette");
const gallery = document.querySelector("#gallery");
const toast = document.querySelector("#toast");
let currentColor = paletteColors[0];
let brushSize = 24;
let erasing = false;
let drawing = false;
let lastPoint = null;
let currentTemplate = 0;
const history = [];

function setup() {
  buildPalette();
  buildGallery();
  bindTools();
  selectTemplate(0, false);
  saveHistory();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

function buildPalette() {
  paletteColors.forEach((color, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `swatch${index === 0 ? " active" : ""}`;
    button.style.background = color;
    button.setAttribute("aria-label", `Chon mau ${index + 1}`);
    button.addEventListener("click", () => {
      currentColor = color;
      erasing = false;
      document.querySelectorAll(".swatch").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      setModeButtons();
    });
    palette.appendChild(button);
  });
}

function buildGallery() {
  templates.forEach((template, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `picture-button${index === 0 ? " active" : ""}`;
    button.setAttribute("aria-label", `Chon tranh ${template.name}`);
    const thumb = document.createElement("canvas");
    thumb.className = "thumb";
    thumb.width = 232;
    thumb.height = 176;
    const label = document.createElement("span");
    label.textContent = template.name;
    button.append(thumb, label);
    gallery.appendChild(button);
    drawTemplate(thumb.getContext("2d"), template.draw, 232, 176, 0.17);
    button.addEventListener("click", () => selectTemplate(index));
  });
}

function bindTools() {
  paintCanvas.addEventListener("pointerdown", startStroke);
  paintCanvas.addEventListener("pointermove", continueStroke);
  paintCanvas.addEventListener("pointerup", endStroke);
  paintCanvas.addEventListener("pointercancel", endStroke);
  paintCanvas.addEventListener("pointerleave", endStroke);

  document.querySelectorAll(".size-button").forEach((button) => {
    button.addEventListener("click", () => {
      brushSize = Number(button.dataset.size);
      document.querySelectorAll(".size-button").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
    });
  });

  document.querySelector("#brushButton").addEventListener("click", () => {
    erasing = false;
    setModeButtons();
  });

  document.querySelector("#eraserButton").addEventListener("click", () => {
    erasing = true;
    setModeButtons();
  });

  document.querySelector("#undoButton").addEventListener("click", undo);
  document.querySelector("#clearButton").addEventListener("click", clearPaint);
  document.querySelector("#saveButton").addEventListener("click", savePicture);
}

function selectTemplate(index, keepPaint = true) {
  currentTemplate = index;
  if (!keepPaint) {
    paintCtx.clearRect(0, 0, paintCanvas.width, paintCanvas.height);
  } else {
    clearPaint(false);
  }
  drawTemplate(outlineCtx, templates[index].draw, outlineCanvas.width, outlineCanvas.height, 1);
  document.querySelectorAll(".picture-button").forEach((button, buttonIndex) => {
    button.classList.toggle("active", buttonIndex === index);
  });
  showToast(`Da chon tranh: ${templates[index].name}`);
}

function setModeButtons() {
  document.querySelector("#brushButton").classList.toggle("active", !erasing);
  document.querySelector("#eraserButton").classList.toggle("active", erasing);
}

function startStroke(event) {
  event.preventDefault();
  drawing = true;
  lastPoint = getCanvasPoint(event);
  paintCanvas.setPointerCapture(event.pointerId);
  paintDot(lastPoint);
}

function continueStroke(event) {
  if (!drawing) return;
  event.preventDefault();
  const point = getCanvasPoint(event);
  paintCtx.save();
  paintCtx.globalCompositeOperation = erasing ? "destination-out" : "source-over";
  paintCtx.strokeStyle = currentColor;
  paintCtx.lineWidth = brushSize;
  paintCtx.lineCap = "round";
  paintCtx.lineJoin = "round";
  paintCtx.beginPath();
  paintCtx.moveTo(lastPoint.x, lastPoint.y);
  paintCtx.lineTo(point.x, point.y);
  paintCtx.stroke();
  paintCtx.restore();
  lastPoint = point;
}

function endStroke() {
  if (!drawing) return;
  drawing = false;
  lastPoint = null;
  saveHistory();
}

function paintDot(point) {
  paintCtx.save();
  paintCtx.globalCompositeOperation = erasing ? "destination-out" : "source-over";
  paintCtx.fillStyle = currentColor;
  paintCtx.beginPath();
  paintCtx.arc(point.x, point.y, brushSize / 2, 0, Math.PI * 2);
  paintCtx.fill();
  paintCtx.restore();
}

function getCanvasPoint(event) {
  const rect = paintCanvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * paintCanvas.width,
    y: ((event.clientY - rect.top) / rect.height) * paintCanvas.height
  };
}

function saveHistory() {
  history.push(paintCtx.getImageData(0, 0, paintCanvas.width, paintCanvas.height));
  if (history.length > 12) history.shift();
}

function undo() {
  if (history.length <= 1) {
    showToast("Chua co net ve de hoan tac");
    return;
  }
  history.pop();
  paintCtx.putImageData(history[history.length - 1], 0, 0);
}

function clearPaint(save = true) {
  paintCtx.clearRect(0, 0, paintCanvas.width, paintCanvas.height);
  if (save) {
    saveHistory();
    showToast("Da xoa mau tren tranh");
  }
}

function savePicture() {
  const exportCanvas = document.createElement("canvas");
  exportCanvas.width = paintCanvas.width;
  exportCanvas.height = paintCanvas.height;
  const ctx = exportCanvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
  ctx.drawImage(paintCanvas, 0, 0);
  ctx.drawImage(outlineCanvas, 0, 0);
  const link = document.createElement("a");
  link.download = `be-to-mau-${templates[currentTemplate].name.toLowerCase().replaceAll(" ", "-")}.png`;
  link.href = exportCanvas.toDataURL("image/png");
  link.click();
  showToast("Da tao anh PNG de luu vao May anh");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 1800);
}

function drawTemplate(ctx, drawer, width, height, scale) {
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.scale(width / 1200, height / 900);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#1d2733";
  ctx.lineWidth = 12 * scale;
  drawer(ctx);
  ctx.restore();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

function oval(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function path(ctx, points, close = false) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  points.slice(1).forEach(([x, y]) => ctx.lineTo(x, y));
  if (close) ctx.closePath();
  ctx.stroke();
}

function curve(ctx, start, curves) {
  ctx.beginPath();
  ctx.moveTo(start[0], start[1]);
  curves.forEach(([c1x, c1y, c2x, c2y, x, y]) => ctx.bezierCurveTo(c1x, c1y, c2x, c2y, x, y));
  ctx.stroke();
}

function drawCat(ctx) {
  circle(ctx, 600, 395, 185);
  path(ctx, [[450, 285], [405, 120], [535, 230]], true);
  path(ctx, [[750, 285], [795, 120], [665, 230]], true);
  circle(ctx, 535, 360, 24);
  circle(ctx, 665, 360, 24);
  path(ctx, [[600, 405], [570, 455], [630, 455]], true);
  curve(ctx, [570, 475], [[545, 505, 500, 500, 485, 468]]);
  curve(ctx, [630, 475], [[655, 505, 700, 500, 715, 468]]);
  line(ctx, 420, 410, 260, 365);
  line(ctx, 420, 455, 250, 455);
  line(ctx, 780, 410, 940, 365);
  line(ctx, 780, 455, 950, 455);
  oval(ctx, 600, 690, 220, 150);
  curve(ctx, [805, 650], [[980, 575, 1000, 780, 840, 760]]);
}

function drawRainbow(ctx) {
  for (let radius = 360; radius >= 150; radius -= 52) {
    ctx.beginPath();
    ctx.arc(600, 690, radius, Math.PI, 0);
    ctx.stroke();
  }
  circle(ctx, 260, 690, 88);
  circle(ctx, 340, 660, 92);
  circle(ctx, 440, 700, 84);
  circle(ctx, 820, 690, 88);
  circle(ctx, 900, 660, 92);
  circle(ctx, 1000, 700, 84);
  circle(ctx, 600, 210, 74);
  for (let i = 0; i < 10; i++) line(ctx, 600, 105, 600 + Math.cos(i * 0.63) * 140, 210 + Math.sin(i * 0.63) * 140);
}

function drawRocket(ctx) {
  path(ctx, [[600, 115], [745, 410], [700, 690], [500, 690], [455, 410]], true);
  circle(ctx, 600, 360, 74);
  path(ctx, [[455, 510], [290, 650], [490, 650]], true);
  path(ctx, [[745, 510], [910, 650], [710, 650]], true);
  path(ctx, [[540, 690], [500, 825], [600, 760], [700, 825], [660, 690]]);
  line(ctx, 505, 470, 695, 470);
  line(ctx, 520, 595, 680, 595);
}

function drawCastle(ctx) {
  path(ctx, [[300, 770], [300, 300], [430, 300], [430, 770]], true);
  path(ctx, [[770, 770], [770, 300], [900, 300], [900, 770]], true);
  path(ctx, [[430, 770], [430, 420], [770, 420], [770, 770]], true);
  path(ctx, [[275, 300], [365, 180], [455, 300]], true);
  path(ctx, [[745, 300], [835, 180], [925, 300]], true);
  path(ctx, [[500, 420], [600, 270], [700, 420]], true);
  path(ctx, [[540, 770], [540, 625], [600, 565], [660, 625], [660, 770]]);
  circle(ctx, 365, 455, 40);
  circle(ctx, 835, 455, 40);
  line(ctx, 430, 535, 770, 535);
}

function drawFish(ctx) {
  oval(ctx, 560, 450, 260, 150);
  path(ctx, [[820, 450], [1030, 280], [1030, 620]], true);
  path(ctx, [[470, 310], [570, 170], [660, 320]], true);
  path(ctx, [[470, 590], [570, 730], [660, 580]], true);
  circle(ctx, 440, 410, 26);
  curve(ctx, [365, 490], [[420, 545, 500, 545, 555, 490]]);
  line(ctx, 710, 325, 710, 575);
  line(ctx, 900, 350, 900, 550);
  circle(ctx, 230, 260, 28);
  circle(ctx, 185, 190, 18);
  circle(ctx, 295, 155, 24);
}

function drawBalloons(ctx) {
  circle(ctx, 420, 300, 110);
  circle(ctx, 600, 235, 125);
  circle(ctx, 790, 315, 105);
  path(ctx, [[420, 410], [390, 460], [450, 460]], true);
  path(ctx, [[600, 360], [565, 420], [635, 420]], true);
  path(ctx, [[790, 420], [760, 470], [820, 470]], true);
  curve(ctx, [420, 460], [[360, 560, 470, 610, 405, 720], [360, 790, 500, 800, 465, 860]]);
  curve(ctx, [600, 420], [[630, 550, 520, 610, 590, 730], [650, 805, 560, 830, 610, 870]]);
  curve(ctx, [790, 470], [[850, 575, 735, 640, 815, 740], [880, 815, 750, 835, 800, 875]]);
}

function drawCar(ctx) {
  path(ctx, [[245, 590], [310, 420], [500, 360], [750, 360], [930, 450], [1010, 590], [950, 660], [300, 660]], true);
  path(ctx, [[485, 385], [440, 495], [610, 495], [610, 380]], true);
  path(ctx, [[640, 380], [640, 495], [830, 495], [740, 385]], true);
  circle(ctx, 405, 670, 70);
  circle(ctx, 835, 670, 70);
  circle(ctx, 405, 670, 30);
  circle(ctx, 835, 670, 30);
  line(ctx, 260, 590, 1000, 590);
}

function drawIceCream(ctx) {
  path(ctx, [[450, 440], [750, 440], [610, 820]], true);
  circle(ctx, 460, 385, 95);
  circle(ctx, 590, 330, 115);
  circle(ctx, 735, 390, 100);
  curve(ctx, [380, 440], [[470, 510, 720, 510, 820, 440]]);
  line(ctx, 520, 555, 675, 710);
  line(ctx, 680, 555, 525, 710);
  circle(ctx, 645, 210, 28);
  line(ctx, 645, 180, 690, 105);
}

function drawFlower(ctx) {
  circle(ctx, 600, 330, 58);
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    oval(ctx, 600 + Math.cos(angle) * 105, 330 + Math.sin(angle) * 105, 54, 88);
  }
  line(ctx, 600, 390, 600, 760);
  curve(ctx, [600, 560], [[510, 495, 405, 520, 360, 625], [470, 650, 535, 620, 600, 560]]);
  curve(ctx, [600, 620], [[705, 550, 810, 585, 850, 700], [730, 720, 660, 690, 600, 620]]);
  path(ctx, [[420, 805], [780, 805], [730, 875], [470, 875]], true);
}

function drawHouse(ctx) {
  path(ctx, [[330, 450], [600, 210], [870, 450]], true);
  path(ctx, [[390, 450], [390, 790], [810, 790], [810, 450]], true);
  path(ctx, [[540, 790], [540, 610], [660, 610], [660, 790]], true);
  path(ctx, [[445, 520], [545, 520], [545, 620], [445, 620]], true);
  path(ctx, [[655, 520], [755, 520], [755, 620], [655, 620]], true);
  line(ctx, 495, 520, 495, 620);
  line(ctx, 445, 570, 545, 570);
  line(ctx, 705, 520, 705, 620);
  line(ctx, 655, 570, 755, 570);
  path(ctx, [[720, 320], [720, 195], [790, 195], [790, 382]]);
}

function drawBoat(ctx) {
  path(ctx, [[250, 600], [950, 600], [820, 760], [380, 760]], true);
  line(ctx, 600, 180, 600, 600);
  path(ctx, [[600, 215], [360, 570], [600, 570]], true);
  path(ctx, [[625, 260], [850, 570], [625, 570]], true);
  curve(ctx, [160, 805], [[290, 760, 420, 850, 560, 805], [700, 760, 830, 850, 1040, 800]]);
}

function drawStarfish(ctx) {
  path(ctx, [[600, 155], [690, 365], [920, 260], [790, 485], [1010, 610], [755, 650], [785, 870], [600, 725], [415, 870], [445, 650], [190, 610], [410, 485], [280, 260], [510, 365]], true);
  circle(ctx, 540, 505, 24);
  circle(ctx, 660, 505, 24);
  curve(ctx, [530, 590], [[575, 640, 625, 640, 670, 590]]);
  circle(ctx, 600, 430, 18);
  circle(ctx, 475, 610, 16);
  circle(ctx, 725, 610, 16);
}

function drawDino(ctx) {
  curve(ctx, [260, 570], [[305, 380, 495, 290, 665, 355], [840, 420, 895, 575, 790, 680], [650, 800, 375, 765, 260, 570]]);
  curve(ctx, [735, 350], [[790, 210, 980, 210, 990, 360], [1000, 500, 820, 500, 780, 390]]);
  circle(ctx, 905, 330, 20);
  path(ctx, [[360, 375], [405, 250], [470, 390]], true);
  path(ctx, [[500, 335], [555, 210], [610, 355]], true);
  path(ctx, [[640, 360], [715, 255], [735, 405]], true);
  path(ctx, [[410, 730], [385, 845], [485, 845], [515, 760]]);
  path(ctx, [[675, 735], [705, 845], [805, 845], [760, 695]]);
  curve(ctx, [260, 570], [[120, 610, 105, 470, 230, 425]]);
}

function drawPlane(ctx) {
  path(ctx, [[190, 470], [945, 360], [1060, 430], [935, 500], [190, 590]], true);
  path(ctx, [[500, 425], [360, 235], [560, 400]], true);
  path(ctx, [[555, 535], [420, 735], [640, 520]], true);
  path(ctx, [[895, 370], [1005, 220], [1020, 410]], true);
  circle(ctx, 440, 505, 34);
  circle(ctx, 565, 485, 34);
  circle(ctx, 690, 465, 34);
}

function drawCupcake(ctx) {
  path(ctx, [[380, 470], [820, 470], [760, 820], [440, 820]], true);
  line(ctx, 440, 540, 760, 540);
  line(ctx, 470, 470, 505, 820);
  line(ctx, 600, 470, 600, 820);
  line(ctx, 730, 470, 695, 820);
  curve(ctx, [350, 475], [[365, 305, 535, 330, 555, 420], [600, 250, 800, 315, 800, 470]]);
  circle(ctx, 610, 250, 28);
  line(ctx, 610, 222, 665, 135);
  circle(ctx, 500, 370, 18);
  circle(ctx, 690, 370, 18);
}

function drawSun(ctx) {
  circle(ctx, 600, 430, 175);
  for (let i = 0; i < 14; i++) {
    const angle = (Math.PI * 2 * i) / 14;
    line(ctx, 600 + Math.cos(angle) * 220, 430 + Math.sin(angle) * 220, 600 + Math.cos(angle) * 315, 430 + Math.sin(angle) * 315);
  }
  circle(ctx, 535, 390, 24);
  circle(ctx, 665, 390, 24);
  curve(ctx, [520, 475], [[565, 540, 635, 540, 680, 475]]);
  curve(ctx, [250, 725], [[390, 660, 480, 775, 600, 715], [720, 655, 825, 770, 950, 700]]);
}

setup();
