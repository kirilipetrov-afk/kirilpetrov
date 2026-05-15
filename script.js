const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const timerEl = document.getElementById('timer');
const restartBtn = document.getElementById('restart');

const game = {
  width: canvas.width,
  height: canvas.height,
  target: { x: 120, y: 120, radius: 28, speed: 3 },
  score: 0,
  timeLeft: 30,
  active: true,
  lastTimestamp: 0,
};

function resetGame() {
  game.score = 0;
  game.timeLeft = 30;
  game.active = true;
  game.target.x = 120;
  game.target.y = 120;
  game.target.speed = 3;
  scoreEl.textContent = game.score;
  timerEl.textContent = game.timeLeft;
}

function drawBackground() {
  ctx.clearRect(0, 0, game.width, game.height);
  const gradient = ctx.createLinearGradient(0, 0, 0, game.height);
  gradient.addColorStop(0, '#1e293b');
  gradient.addColorStop(1, '#0f172a');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, game.width, game.height);
}

function drawTarget() {
  const { x, y, radius } = game.target;
  const shadow = ctx.createRadialGradient(x, y, radius * 0.2, x, y, radius * 1.2);
  shadow.addColorStop(0, 'rgba(255, 70, 70, 0.75)');
  shadow.addColorStop(1, 'rgba(255, 70, 70, 0)');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.55, 0, Math.PI * 2);
  ctx.stroke();
}

function drawInfo() {
  ctx.font = '22px Inter, system-ui';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('Hit the target!', 24, 38);
}

function updateTarget(delta) {
  const t = game.target;
  t.x += t.speed * delta;
  t.y += t.speed * 0.65 * delta;

  if (t.x - t.radius < 0 || t.x + t.radius > game.width) {
    t.speed = -t.speed;
  }
  if (t.y - t.radius < 0 || t.y + t.radius > game.height) {
    t.y = Math.min(Math.max(t.y, t.radius), game.height - t.radius);
    t.speed = -t.speed;
  }
}

function spawnTarget() {
  const margin = 70;
  game.target.x = margin + Math.random() * (game.width - margin * 2);
  game.target.y = margin + Math.random() * (game.height - margin * 2);
  game.target.speed = 2 + Math.random() * 3;
}

function gameLoop(timestamp) {
  if (!game.active) return;
  const delta = (timestamp - game.lastTimestamp) / 30;
  game.lastTimestamp = timestamp;

  drawBackground();
  drawInfo();
  updateTarget(delta);
  drawTarget();

  requestAnimationFrame(gameLoop);
}

function tickTimer() {
  if (!game.active) return;
  game.timeLeft -= 1;
  timerEl.textContent = game.timeLeft;
  if (game.timeLeft <= 0) {
    game.active = false;
    timerEl.textContent = 0;
    alert(`Time's up! Final score: ${game.score}`);
  }
}

function getPointerPosition(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}

function handleCanvasClick(event) {
  if (!game.active) return;
  const pointer = getPointerPosition(event);
  const dx = pointer.x - game.target.x;
  const dy = pointer.y - game.target.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  if (distance <= game.target.radius) {
    game.score += 10;
    scoreEl.textContent = game.score;
    spawnTarget();
  }
}

canvas.addEventListener('click', handleCanvasClick);
restartBtn.addEventListener('click', () => {
  resetGame();
  game.lastTimestamp = performance.now();
  requestAnimationFrame(gameLoop);
});

resetGame();
spawnTarget();
game.lastTimestamp = performance.now();
requestAnimationFrame(gameLoop);
setInterval(tickTimer, 1000);
