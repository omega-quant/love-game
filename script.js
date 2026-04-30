const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 400;

// UI
const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const winScreen = document.getElementById("winScreen");
const scoreText = document.getElementById("score");

// Images
let playerImg = new Image();
playerImg.src = "player.png";

let gfImg = new Image();
gfImg.src = "gf.png";

// Player
let player = { x: 100, y: 180, size: 50, speed: 5 };

// Controls
let keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// Mobile press
function pressKey(key) {
  keys[key] = true;
  setTimeout(() => keys[key] = false, 100);
}

// Game data
let obstacles = [];
let frame = 0;
let score = 0;
let gameRunning = false;
let winning = false;
let hugging = false;
let hugProgress = 0;
let hearts = [];

// Start
function startGame() {
  startScreen.classList.add("hidden");
  gameRunning = true;
  gameLoop();
}

// Restart
function restartGame() {
  gameOverScreen.classList.add("hidden");
  winScreen.classList.add("hidden");

  obstacles = [];
  player.x = 100;
  player.y = 180;
  frame = 0;
  score = 0;
  gameRunning = true;
  winning = false;

  gameLoop();
}

// Spawn colorful obstacles
function spawnObstacle() {
  obstacles.push({
    x: canvas.width,
    y: Math.random() * (canvas.height - 60),
    size: 30,
    color: `hsl(${Math.random()*360}, 80%, 60%)`,
    type: Math.random() > 0.5 ? "circle" : "heart"
  });
}

// Draw heart
function drawHeart(x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x, y-15, x-25, y-15, x-25, y);
  ctx.bezierCurveTo(x-25, y+15, x, y+25, x, y+35);
  ctx.bezierCurveTo(x, y+25, x+25, y+15, x+25, y);
  ctx.bezierCurveTo(x+25, y-15, x, y-15, x, y);
  ctx.fill();
}

function createHearts(x, y) {
  for (let i = 0; i < 15; i++) {
    hearts.push({
      x: x,
      y: y,
      size: Math.random() * 6 + 4,
      speedX: (Math.random() - 0.5) * 3,
      speedY: -Math.random() * 3,
      life: 60
    });
  }
}
// Movement
function movePlayer() {
  if (keys["ArrowUp"]) player.y -= player.speed;
  if (keys["ArrowDown"]) player.y += player.speed;
  if (keys["ArrowLeft"]) player.x -= player.speed;
  if (keys["ArrowRight"]) player.x += player.speed;
}

// Collision
function checkCollision(a, b) {
  return a.x < b.x + b.size &&
         a.x + a.size > b.x &&
         a.y < b.y + b.size &&
         a.y + a.size > b.y;
}

// Game loop
function gameLoop() {
  if (!gameRunning) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!winning) movePlayer();

  // Draw player
  ctx.drawImage(playerImg, player.x, player.y, player.size, player.size);

  // Obstacles
  if (!winning && frame % 80 === 0) spawnObstacle();

  obstacles.forEach(obs => {
    obs.x -= 4;

    if (obs.type === "circle") {
      ctx.fillStyle = obs.color;
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, obs.size/2, 0, Math.PI*2);
      ctx.fill();
    } else {
      drawHeart(obs.x, obs.y, obs.size, obs.color);
    }

    if (!winning && checkCollision(player, obs)) {
      gameRunning = false;
      gameOverScreen.classList.remove("hidden");
    }
  });

  // Score
  if (!winning) score++;
  scoreText.innerText = "Score: " + score;

  // WIN
  if (score > 1200 && !winning) {
  winning = true;
}

if (winning) {
  let targetX = 600;
  let targetY = 150;

  // Move player toward gf
  player.x += (targetX - player.x) * 0.03;
  player.y += (targetY - player.y) * 0.03;

  // Draw gf
  ctx.drawImage(gfImg, targetX, targetY, 80, 80);

  // When close → start hugging
  if (!hugging && Math.abs(player.x - targetX) < 10) {
    hugging = true;
    createHearts(targetX + 40, targetY + 40);
  }

  // Hug animation
  if (hugging) {
    hugProgress += 0.02;

    let scale = 1 + Math.sin(hugProgress * 5) * 0.1;

    ctx.save();
    ctx.translate(targetX + 40, targetY + 40);
    ctx.scale(scale, scale);

    // Draw both together
    ctx.drawImage(playerImg, -40, -40, 80, 80);
    ctx.drawImage(gfImg, 0, -40, 80, 80);

    ctx.restore();

    // Text
    ctx.fillStyle = "pink";
    ctx.font = "30px Arial";
    ctx.fillText("Together Forever ❤️", 250, 80);

    // End game after animation
    if (hugProgress > 3) {
      gameRunning = false;
      winScreen.classList.remove("hidden");
    }
  }
}
  hearts.forEach((h, i) => {
  h.x += h.speedX;
  h.y += h.speedY;
  h.life--;

  ctx.fillStyle = "pink";
  ctx.beginPath();
  ctx.arc(h.x, h.y, h.size, 0, Math.PI * 2);
  ctx.fill();

  if (h.life <= 0) hearts.splice(i, 1);
});

  frame++;
  requestAnimationFrame(gameLoop);
}
function startMove(key) {
  keys[key] = true;
}

function stopMove(key) {
  keys[key] = false;
}
