let currentPlayer = "X";
let board = Array(9).fill("");
let gameActive = false;
let timerEnabled = false;
let timerSeconds = 10;
let timerId = null;
let timeLeft = 0;
let scores = { X: 0, O: 0, D: 0 };
let playerNames = { X: "Player X", O: "Player O" };
let tournamentMode = false;
let roundsPlayed = 0;
let tournamentWins = { X: 0, O: 0 };

const menuScreen = document.getElementById("menuScreen");
const gameScreen = document.getElementById("gameScreen");
const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const timerBox = document.getElementById("timerBox");
const nameXEl = document.getElementById("nameX");
const nameOEl = document.getElementById("nameO");
const scoreXEl = document.getElementById("scoreX");
const scoreOEl = document.getElementById("scoreO");
const scoreDEl = document.getElementById("scoreD");

const playHumanBtn = document.getElementById("playHuman");
const playAIBtn = document.getElementById("playAI");
const restartBtn = document.getElementById("restart");
const backMenuBtn = document.getElementById("backMenu");
const themeToggle = document.getElementById("themeToggle");

const playerXInput = document.getElementById("playerX");
const playerOInput = document.getElementById("playerO");
const enableTimerInput = document.getElementById("enableTimer");
const timerSecondsInput = document.getElementById("timerSeconds");
const tournamentModeInput = document.getElementById("tournamentMode");

const WIN_LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function startHumanGame() {
  const nameX = playerXInput.value.trim();
  const nameO = playerOInput.value.trim();
  playerNames.X = nameX || "Player X";
  playerNames.O = nameO || "Player O";
  nameXEl.textContent = playerNames.X;
  nameOEl.textContent = playerNames.O;

  timerEnabled = enableTimerInput.checked;
  timerSeconds = Math.max(3, Math.min(60, parseInt(timerSecondsInput.value || "10", 10)));
  timerBox.textContent = timerEnabled ? `Timer: ${timerSeconds}s` : "Timer: —";

  tournamentMode = tournamentModeInput.checked;
  roundsPlayed = 0;
  tournamentWins = { X: 0, O: 0 };

  menuScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  resetBoard(true);
}

function resetBoard(startNew = false) {
  board = Array(9).fill("");
  currentPlayer = "X";
  gameActive = true;

  boardEl.innerHTML = "";
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.dataset.index = String(i);
    cell.addEventListener("click", onCellClick, { once: true });
    boardEl.appendChild(cell);
  }

  updateStatus(`${playerNames[currentPlayer]}'s Turn (${currentPlayer})`);

  stopTimer();
  if (timerEnabled) startTurnTimer();
}

function onCellClick(e) {
  if (!gameActive) return;
  const idx = Number(e.currentTarget.dataset.index);
  if (board[idx] !== "") return;

  board[idx] = currentPlayer;
  e.currentTarget.textContent = currentPlayer;
  e.currentTarget.classList.add("disabled");

  if (checkWinFor(currentPlayer)) {
    endGame(`${playerNames[currentPlayer]} Wins!`, currentPlayer);
    return;
  }

  if (board.every(v => v !== "")) {
    endGame("It's a Draw!", "D");
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  updateStatus(`${playerNames[currentPlayer]}'s Turn (${currentPlayer})`);

  if (timerEnabled) startTurnTimer();
}

function checkWinFor(p) {
  return WIN_LINES.some(line => line.every(i => board[i] === p));
}

function endGame(message, resultKey) {
  gameActive = false;
  updateStatus(message);

  const cells = [...document.querySelectorAll(".cell")];
  const winLine = WIN_LINES.find(line => line.every(i => board[i] === (resultKey === "D" ? "" : resultKey)));
  if (winLine && resultKey !== "D") winLine.forEach(i => cells[i].classList.add("win"));

  if (resultKey === "X" || resultKey === "O") {
    scores[resultKey] += 1;
    if (tournamentMode) tournamentWins[resultKey] += 1;
  } else {
    scores.D += 1;
  }
  renderScores();

  stopTimer();

  if (tournamentMode) {
    roundsPlayed++;
    if (tournamentWins.X === 2 || tournamentWins.O === 2 || roundsPlayed >= 3) {
      alert(`Tournament Over!\nWinner: ${tournamentWins.X > tournamentWins.O ? playerNames.X : (tournamentWins.O > tournamentWins.X ? playerNames.O : "Draw")}`);
      backMenuBtn.click();
      return;
    } else {
      setTimeout(() => resetBoard(true), 1000);
    }
  }
}

function renderScores() {
  scoreXEl.textContent = String(scores.X);
  scoreOEl.textContent = String(scores.O);
  scoreDEl.textContent = String(scores.D);
}

function updateStatus(text) { statusEl.textContent = text; }

function startTurnTimer() {
  stopTimer();
  timeLeft = timerSeconds;
  timerBox.textContent = `Timer: ${timeLeft}s`;
  timerId = setInterval(() => {
    timeLeft -= 1;
    timerBox.textContent = `Timer: ${timeLeft}s`;
    if (timeLeft <= 0) {
      stopTimer();
      autoMoveForCurrent();
    }
  }, 1000);
}

function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

function autoMoveForCurrent() {
  if (!gameActive) return;
  const empty = board.map((v,i)=>v===""?i:-1).filter(i=>i!==-1);
  if (empty.length===0) return;
  const idx = empty[Math.floor(Math.random()*empty.length)];
  const cell = boardEl.querySelector(`.cell[data-index="${idx}"]`);
  if (cell) cell.click();
}

playHumanBtn.addEventListener("click", startHumanGame);
playAIBtn.addEventListener("click", () => alert("AI mode will be added soon (Minimax + Alpha-Beta). For now, try Play vs Human!"));
restartBtn.addEventListener("click", () => resetBoard(false));
backMenuBtn.addEventListener("click", () => {
  stopTimer();
  gameActive = false;
  gameScreen.classList.add("hidden");
  menuScreen.classList.remove("hidden");
});
themeToggle.addEventListener("click", () => {
  const dark = document.body.classList.toggle("theme-dark");
  themeToggle.textContent = `Theme: ${dark ? "Dark" : "Royal"}`;
});

renderScores();
