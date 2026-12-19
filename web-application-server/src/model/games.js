
// FINIS Task 1
import {randomUUID} from "node:crypto";
import Board from "./board.js";
import {
  legalMoves,
  validateMove as validateChessMove,
  getEngineMove,
} from "./move-generator.js";
import {
  GameNotFoundError,
  IllegalMoveError,
  GameFinishedError,
} from "../errors.js";

// INCIPIT Task 1
const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

const games = new Map();
export async function createGame(fen = START_FEN) {
  const board = Board.parse(fen);
  const legalMove = await legalMoves(fen);

  if (legalMove.length === 0) {
    throw new GameFinishedError("Cannot start a game from a finished position");
  }

  const game= {
    id: randomUUID(),
    board,
    status:"ongoing",
    lastMove: null,

  };
  games.set(game.id,game);
  return game;
}
export function getGame(id) {
  const game = games.get(id);

  if (!game) {
    throw new GameNotFoundError(id);
  }

  return game;
}

export async function getGameLegalMoves(id,from) {
    const game = getGame(id);
    return legalMoves(game.board.toFen(),from)
}
function ensureGameIsOngoing(game){
    if(game.status != "ongoing"){
        throw new GameFinishedError();
    }
}
function updateGame(game, move, position){
    game.board = Board.parse(position.fen);
    game.status = position.status;
    game.lastMove = {
    from: move.from,
    to: move.to,
    promotion: move.promotion ?? null,
    inCheck: position.inCheck,
  };
  return game;
}

export async function playMove(id, move) {
  const game = getGame(id);
  ensureGameIsOngoing(game);

  const result = await validateChessMove(game.board.toFen(), move);

  if (!result.legal) {
    throw new IllegalMoveError();
  }

  return updateGame(game, move, result.position);
}

export async function playEngineMove(id, depth) {
    const game = getGame(id);
    ensureGameIsOngoing(game);

    const result = await getEngineMove(game.board.toFen(), depth);
    return updateGame(game, result.move, result.position);
}
