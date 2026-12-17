const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const overlay = document.getElementById("overlay");
const overlayKicker = document.getElementById("overlay-kicker");
const overlayTitle = document.getElementById("overlay-title");
const startButton = document.getElementById("start-button");
const pauseButton = document.getElementById("pause-button");

const gridSize = 20;
const tileSize = canvas.width / gridSize;
let snake;
let food;
let direction;
let nextDirection;
let score;
let best = Number(localStorage.getItem("neonSnakeBest") || 0);
let running = false;
let paused = false;
let timer = null;

bestEl.textContent = formatScore(best);

function formatScore(value) {
  return String(value).padStart(3, "0");
}

function resetGame() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  paused = false;
  pauseButton.textContent = "Jeda";
  scoreEl.textContent = "000";
  placeFood();
  draw();
}

function placeFood() {
  do {
    food = {
      x: Math.floor(Math.random() * gridSize),
      y: Math.floor(Math.random() * gridSize)
    };
  } while (snake.some((segment) => segment.x === food.x && segment.y === food.y));
}

function startGame() {
  resetGame();
  running = true;
  overlay.classList.add("hidden");
  clearInterval(timer);
  timer = setInterval(tick, 95);
}

function endGame() {
  running = false;
  clearInterval(timer);
  if (score > best) {
    best = score;
    localStorage.setItem("neonSnakeBest", String(best));
    bestEl.textContent = formatScore(best);
  }
  overlayKicker.textContent = "SKOR " + formatScore(score);
  overlayTitle.textContent = "Game Over";
  startButton.textContent = "MAIN LAGI";
  overlay.classList.remove("hidden");
}

function togglePause() {
  if (!running) return;
  paused = !paused;
  pauseButton.textContent = paused ? "Lanjut" : "Jeda";
  if (paused) {
    overlayKicker.textContent = "PERMAINAN";
    overlayTitle.textContent = "Jeda";
    startButton.textContent = "LANJUTKAN";
    overlay.classList.remove("hidden");
  } else {
    overlay.classList.add("hidden");
  }
}

function tick() {
  if (!running || paused) return;

  direction = nextDirection;
  const head = snake[0];
  const nextHead = { x: head.x + direction.x, y: head.y + direction.y };

  if (
    nextHead.x < 0 || nextHead.x >= gridSize ||
    nextHead.y < 0 || nextHead.y >= gridSize ||
    snake.some((segment) => segment.x === nextHead.x && segment.y === nextHead.y)
  ) {
    endGame();
    return;
  }

  snake.unshift(nextHead);
  if (nextHead.x === food.x && nextHead.y === food.y) {
    score++;
    scoreEl.textContent = formatScore(score);
    placeFood();
  } else {
    snake.pop();
  }
  draw();
}

function draw() {
  ctx.fillStyle = "#080d17";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(66, 245, 255, 0.055)";
  ctx.lineWidth = 1;
  for (let i = 1; i < gridSize; i++) {
    const position = i * tileSize + 0.5;
    ctx.beginPath();
    ctx.moveTo(position, 0);
    ctx.lineTo(position, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, position);
    ctx.lineTo(canvas.width, position);
    ctx.stroke();
  }

  ctx.shadowColor = "#ff4fd8";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#ff4fd8";
  ctx.beginPath();
  ctx.arc(
    food.x * tileSize + tileSize / 2,
    food.y * tileSize + tileSize / 2,
    tileSize * 0.34,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.shadowBlur = 0;

  snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? "#c8ff9a" : "#a8ff60";
    ctx.shadowColor = "#a8ff60";
    ctx.shadowBlur = index === 0 ? 14 : 6;
    const gap = 3;
    ctx.fillRect(
      segment.x * tileSize + gap,
      segment.y * tileSize + gap,
      tileSize - gap * 2,
      tileSize - gap * 2
    );
  });
  ctx.shadowBlur = 0;
}

function setDirection(name) {
  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };
  const chosen = directions[name];
  if (!chosen) return;
  if (chosen.x + direction.x === 0 && chosen.y + direction.y === 0) return;
  nextDirection = chosen;
}

startButton.addEventListener("click", () => {
  if (paused) {
    togglePause();
  } else {
    startGame();
  }
});

pauseButton.addEventListener("click", togglePause);

document.querySelectorAll(".control").forEach((button) => {
  button.addEventListener("pointerdown", () => {
    setDirection(button.dataset.direction);
    button.classList.add("active");
  });
  button.addEventListener("pointerup", () => button.classList.remove("active"));
  button.addEventListener("pointerleave", () => button.classList.remove("active"));
});

window.addEventListener("keydown", (event) => {
  const keyMap = {
    ArrowUp: "up",
    w: "up",
    W: "up",
    ArrowDown: "down",
    s: "down",
    S: "down",
    ArrowLeft: "left",
    a: "left",
    A: "left",
    ArrowRight: "right",
    d: "right",
    D: "right"
  };
  if (keyMap[event.key]) {
    event.preventDefault();
    setDirection(keyMap[event.key]);
  } else if (event.key === " " || event.key === "p" || event.key === "P") {
    event.preventDefault();
    togglePause();
  }
});

resetGame();
