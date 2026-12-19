class FenError extends Error {
  constructor(fen, { at, length = 1, expected, found }) {
    const foundDescription =
      found === undefined || found === null ? "the end of the FEN" : `${found}`;
    const name = "FenError";

    super(
      `Invalid FEN: expected ${expected} at index ${at}, but found "${foundDescription}" in "${fen}"`,
    );

    this.name = name;
    this.fen = fen;
    this.at = at;
    this.length = length;
    this.expected = expected;
    this.found = foundDescription;
  }
}

class GameNotFoundError extends Error {
  constructor(id) {
    super(`Game "${id}" was not found`);
    this.name = "GameNotFoundError";
  }
}

class IllegalMoveError extends Error {
  constructor(message = "The move is illegal") {
    super(message);
    this.name = "IllegalMoveError";
  }
}
class GameFinishedError extends Error {
  constructor(message = "The game is already finished") {
    super(message);
    this.name = "GameFinishedError";
  }
}

class InvalidBodyError extends Error {
  constructor(message = "The request body must be a JSON object") {
    super(message);
    this.name = "InvalidBodyError";
  }
}

class MoveGeneratorError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "MoveGeneratorError";
    this.status = status;
  }
}
export {
  FenError,
  GameNotFoundError,
  IllegalMoveError,
  GameFinishedError,
  InvalidBodyError,
  MoveGeneratorError
};