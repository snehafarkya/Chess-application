const gamesUrl = "/api/games";
const WARNING_AFTER_SECONDS=10;
const TIME_LIMIT_SECONDS=20;
const main = document.createElement("main");
const controls = document.createElement("section");
const title = document.createElement("h1");
title.textContent = "Chess";

const form = document.createElement("form");
const fenLabel = document.createElement("label");
fenLabel.htmlFor = "fen";
fenLabel.textContent = "Start position (FEN)";

const fenInput = document.createElement("input");
fenInput.id = "fen";
fenInput.name = "fen";
fenInput.placeholder = "Leave empty for the standard position";

const startButton = document.createElement("button");
startButton.type = "submit";
startButton.textContent = "New game";

form.append(fenLabel, fenInput, startButton);

const errorArea = document.createElement("p");
errorArea.id = "error";
errorArea.setAttribute("role", "alert");

const progress = document.createElement("p");
progress.setAttribute("aria-live", "polite");

controls.append(title, form, errorArea, progress);
const clock = document.createElement("p");
clock.id = "clock";

controls.append(title, form, errorArea, progress, clock);
const boardElement = document.createElement("div");
boardElement.id = "board";
boardElement.setAttribute("aria-label", "Chessboard");

main.append(controls, boardElement);
document.body.replaceChildren(main);

let game = null;
let selectedSquare = null;
let targetSquares = [];
let busy = false;
let deadline = null;
let timedOut = false;

function startTurnTimer() {
  timedOut = false;
  const whiteToMove = game.status === "ongoing" && game.sideToMove === "white";
  deadline = whiteToMove ? Date.now() + TIME_LIMIT_SECONDS * 1000 : null;
}
// Update the clock display every second
function updateClock() {
  if (deadline === null || timedOut) {
    clock.textContent = "";
    clock.classList.remove("warning");
    return;
  }
  if (busy) return;

  const left = Math.max(0, Math.floor((deadline - Date.now()) / 1000));
  const warning = left <= TIME_LIMIT_SECONDS - WARNING_AFTER_SECONDS;
clock.textContent = warning
    ? `Hurry up! ${left}s left`
    : `Your time: ${left}s`;
  clock.classList.toggle("warning", warning);

  if (left === 0) {
    timedOut = true;
    clearSelection();
    render();
  }
}

function clearSelection() {
  selectedSquare = null;
  targetSquares = [];
}

function showError(message) {
  errorArea.textContent = message;
}

async function requestJson(path, options = {}) {
  let response;

  try {
    response = await fetch(path, options);
  } catch {
    const error = new Error(
      "Cannot reach the server. Check that the web and application servers are running.",
    );
    error.unreachable = true;
    throw error;
  }

  const text = await response.text();
  let data = null;

  if (text !== "") {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    throw new Error(
      data?.error ?? `The server returned status ${response.status}`,
    );
  }

  return data;
}

function postJson(body) {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

function updateStatus() {
    if (busy) return;
    if(!game){
         progress.textContent = "Start a new game to begin.";
  } else if (timedOut) {
    progress.textContent = "Time is up. Black wins on time.";
   const dialog = document.createElement("dialog");
   dialog.classList.add("dialog");


dialog.textContent = "Time is up. Black wins on time.";

const closeButton = document.createElement("button");
closeButton.classList.add("closeButton");
closeButton.textContent = "Close";

closeButton.addEventListener("click", () => {
    dialog.close();
});

dialog.append(closeButton);
document.body.append(dialog);

dialog.showModal();

  } else if (game.status !== "ongoing") {
    progress.textContent = `Game over: ${game.status}.`;
  } else if (game.sideToMove === "black") {
    progress.textContent = "Black to move.";
  } else {
    progress.textContent = "White to move.";
  }
}

function renderBoard() {
  boardElement.replaceChildren();

  const piecesBySquare = new Map(
    (game?.pieces ?? []).map((piece) => [piece.square, piece]),
  );
  const lastMoveSquares = new Set(
    game?.lastMove ? [game.lastMove.from, game.lastMove.to] : [],
  );

  // Rank 8 first puts White at the bottom of the board.
  for (let rank = 8; rank >= 1; rank--) {
    for (let fileIndex = 0; fileIndex < 8; fileIndex++) {
      const file = "abcdefgh"[fileIndex];
      const squareName = `${file}${rank}`;
      const square = document.createElement("button");

      square.type = "button";
      square.className = `square ${
        (fileIndex + rank) % 2 === 1 ? "dark" : "light"
      }`;
      square.setAttribute("aria-label", squareName);

      if (squareName === selectedSquare) {
        square.classList.add("selected");
      }
      if (targetSquares.includes(squareName)) {
        square.classList.add("target");
      }
      if (lastMoveSquares.has(squareName)) {
        square.classList.add("last-move");
      }

      const piece = piecesBySquare.get(squareName);
      if (piece) {
        const image = document.createElement("img");
        const color = piece.color === "white" ? "w" : "b";
        const letter = piece.letter.toUpperCase();

        image.src = `/static/pieces/${color}${letter}.svg`;
        image.alt = `${piece.color} ${piece.name}`;
        square.append(image);
      }

      square.disabled =
        busy ||
        timedOut ||
        !game ||
        game.status !== "ongoing" ||
        game.sideToMove !== "white";

      square.addEventListener("click", () => handleSquareClick(squareName));
      boardElement.append(square);
    }
  }
}

function render() {
  renderBoard();
  updateStatus();
  updateClock();
  startButton.disabled = busy;
  fenInput.disabled = busy;
}

async function runWhileBusy(message, action) {
    if (busy) return;
    busy = true;
   showError("");
  progress.textContent = message;
  render();

  try {
    await action();
  } catch (error) {
    showError(
      error.unreachable
        ? error.message
        : error.message || "The request failed.",
    );
  } finally {
    busy = false;
    render();
  }
}

async function requestEngineMove() {
  if (!game || game.status !== "ongoing" || game.sideToMove !== "black") {
    return;
  }

  progress.textContent = "Black is thinking…";
  game = await requestJson(`${gamesUrl}/${game.id}/engine-move`, postJson({}));
  startTurnTimer();
  clearSelection();
  render();
}
//submit new game form
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  runWhileBusy("Starting game…", async () => {
    const fen = fenInput.value.trim();
    game = await requestJson(gamesUrl, postJson(fen ? { fen } : {}));
    startTurnTimer();
    clearSelection();
    render();

    // If the supplied FEN has Black to move, let the engine move first.
    if (game.status === "ongoing" && game.sideToMove === "black") {
      await requestEngineMove();
    }
  });
});

async function handleSquareClick(squareName) {
  if (
    busy ||
    timedOut ||
    !game ||
    game.status !== "ongoing" ||
    game.sideToMove !== "white"
  ) {
    return;
  }

  if (selectedSquare && targetSquares.includes(squareName)) {
    const from = selectedSquare;
    const movingPiece = game.pieces.find((piece) => piece.square === from);
    const promotion =
      movingPiece?.letter.toLowerCase() === "p" &&
      (squareName.endsWith("8") || squareName.endsWith("1"))
        ? "q"
        : null;

    await runWhileBusy("Sending your move…", async () => {
      game = await requestJson(
        `${gamesUrl}/${game.id}/moves`,
        postJson({ from, to: squareName, promotion }),
      );
      startTurnTimer();
      clearSelection();
      render();

      if (game.status === "ongoing" && game.sideToMove === "black") {
        await requestEngineMove();
      }
    });

    return;
  }

  const piece = game.pieces.find((item) => item.square === squareName);

  if (piece?.color !== "white") {
    clearSelection();
    render();
    return;
  }

  await runWhileBusy("Finding legal moves…", async () => {
    selectedSquare = squareName;

    const query = new URLSearchParams({ from: squareName });
    const moves = await requestJson(
      `${gamesUrl}/${game.id}/legal-moves?${query}`,
    );

    targetSquares = moves.map((move) => move.to);
  });

  render();
}

render();
setInterval(updateClock, 250);
