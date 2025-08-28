const tiles = document.querySelectorAll('.tile');
const scoreBoard = document.querySelector('.score');
const highScoreBoard = document.querySelector('.high-score');
const gameMessage = document.getElementById('gameMessage');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const gameButtons = document.getElementById('gameButtons');
const endButtons = document.getElementById('endButtons');
const timeDisplay = document.getElementById('timeLeft');

let countdownInterval;
let timeRemaining = 30;
let tileTimeout;
let lastTile;
let timeUp = false;
let score = 0;
let highScore = localStorage.getItem('highScore') || 0;
let gameTimeout;
let gamePaused = false;

highScoreBoard.textContent = highScore;

function randomTime(min, max) {
  return Math.round(Math.random() * (max - min) + min);
}

function randomTile(tiles) {
  const idx = Math.floor(Math.random() * tiles.length);
  const tile = tiles[idx];
  if (tile === lastTile) return randomTile(tiles);
  lastTile = tile;
  return tile;
}

function revealTile() {
  if (timeUp || gamePaused) return;

  const time = randomTime(500, 1000);
  const tile = randomTile(tiles);
  tile.classList.add('up');

  tileTimeout = setTimeout(() => {
    tile.classList.remove('up');
    if (!timeUp && !gamePaused) revealTile();
  }, time);
}

function startGame() {
  score = 0;
  timeRemaining = 30;
  scoreBoard.textContent = score;
  timeDisplay.textContent = timeRemaining;
  timeUp = false;
  gamePaused = false;

  startBtn.style.display = 'none';
  gameButtons.style.display = 'flex';
  endButtons.style.display = 'none';
  gameMessage.style.display = 'none';

  pauseBtn.textContent = 'Pause';
  pauseBtn.onclick = pauseGame;

  revealTile();
  startCountdown();
}

function startCountdown() {
  clearInterval(countdownInterval);
  countdownInterval = setInterval(() => {
    if (gamePaused || timeUp) return;

    timeRemaining--;
    timeDisplay.textContent = timeRemaining;

    if (timeRemaining <= 0) {
      clearInterval(countdownInterval);
      endGame();
    }
  }, 1000);
}

function pauseGame() {
  gamePaused = true;
  clearTimeout(gameTimeout);
  pauseBtn.textContent = 'Resume';
  pauseBtn.onclick = resumeGame;
}

function resumeGame() {
  gamePaused = false;
  pauseBtn.textContent = 'Pause';
  pauseBtn.onclick = pauseGame;
  revealTile();
  gameTimeout = setTimeout(() => endGame(), timeRemaining * 1000);
}

function endGame() {
  timeUp = true;
  clearInterval(countdownInterval);

  if (score > highScore) {
    highScore = score;
    localStorage.setItem('highScore', highScore);
    highScoreBoard.textContent = highScore;
  }

  gameMessage.textContent = '🎉 Game Over!';
  gameMessage.style.display = 'block';

  gameButtons.style.display = 'none';
  endButtons.style.display = 'flex';
}

function resetGame() {
  timeUp = true;
  gamePaused = false;
  clearInterval(countdownInterval);
  clearTimeout(gameTimeout);
  clearTimeout(tileTimeout);

  tiles.forEach(tile => tile.classList.remove('up', 'hit'));

  score = 0;
  timeRemaining = 30;
  scoreBoard.textContent = score;
  timeDisplay.textContent = timeRemaining;
  gameMessage.style.display = 'none';

  pauseBtn.textContent = 'Pause';
  pauseBtn.onclick = pauseGame;

  gameButtons.style.display = 'flex';
  endButtons.style.display = 'none';

  setTimeout(() => {
    timeUp = false;
    revealTile();
    startCountdown();
  }, 100);
}

function newGame() {
  score = 0;
  highScore = 0;
  timeRemaining = 30;
  timeDisplay.textContent = timeRemaining;
  scoreBoard.textContent = score;
  localStorage.removeItem('highScore');
  highScoreBoard.textContent = '0';
  gameMessage.style.display = 'none';
  startBtn.style.display = 'inline-block';
  endButtons.style.display = 'none';
}

function smashTile(e) {
  if (!e.isTrusted) return;
  const tile = e.currentTarget;
  if (!tile.classList.contains('up')) return;

  score++;
  scoreBoard.textContent = score;
  tile.classList.remove('up');

  tile.classList.add('hit');
  setTimeout(() => tile.classList.remove('hit'), 200);
}

// Add click event to tiles
tiles.forEach(tile => tile.addEventListener('click', smashTile));
