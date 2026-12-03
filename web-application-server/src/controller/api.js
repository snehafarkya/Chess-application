import { Hono } from "hono";
import Board from "../model/board.js";
import { serializeBoard, serializePiece } from "../server-view/serialize.js";
import { legalMoves, validateMove, getEngineMove } from "../model/move-generator.js";

const api = new Hono();

api.get("/board", (c) => {
  const fen =
    c.req.query("fen") ||
    "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

  const board = Board.parse(fen);

  return Response.json(serializeBoard(board));
});

api.get("/board/square", (c) => {
  const square = c.req.query("square");
  const fen =
    c.req.query("fen") ||
    "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

  if (!/^[a-h][1-8]$/.test(square)) {
    return Response.json({ error: "Invalid square format." }, { status: 400 });
  }
  const board = Board.parse(fen);
  const piece = board.pieceAt(square);
  if (!piece) {
    return Response.json(null);
  }
  return Response.json(serializePiece(piece, square));
});

// api to get all pieces on the board, optionally filtered by color
api.get("/board/pieces", (c) => {
  const color = c.req.query("color");
  const fen =
    c.req.query("fen") ||
    "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

  if (color && !["white", "black"].includes(color)) {
    return Response.json({ error: "Invalid color." }, { status: 400 });
  }
  const board = Board.parse(fen);
  const pieces = board.pieces
    .filter(([square, piece]) => !color || piece.color === color)
    .map(([square, piece]) => serializePiece(piece, square));
  return Response.json(pieces);
});

api.get("/moves", async (c) => {
  const fen =
    c.req.query("fen") ||
    "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

  const from = c.req.query("from");
  const moves = await legalMoves(fen, from);

  return Response.json(moves);
});

api.get("/move", async (c) => {
const fen =
  c.req.query("fen") ||
  "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

const from = c.req.query("from");
const to = c.req.query("to");
const promotion = c.req.query("promotion");
if (!from || !to) {
  return Response.json(
    { error: "Both from and to parameters are required." },
    { status: 400 },
  );
}
if (!/^[a-h][1-8]$/.test(from) || !/^[a-h][1-8]$/.test(to)) {
  return Response.json(
    { error: "Invalid square format." },
    { status: 400 },
  );
}
if (promotion && !["q", "r", "b", "n"].includes(promotion)) {
  return Response.json(
    { error: "Invalid promotion piece." },
    { status: 400 },
  );
}
const move = {
  from,
  to,
  promotion: promotion || null,
};
const result = await validateMove(fen, move);

return Response.json(result);

});

api.get("/engine-move", async (c) => {
  const fen =
    c.req.query("fen") ||
    "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
 const depthParam = c.req.query("depth");

if (depthParam !== undefined && !["1", "2", "3"].includes(depthParam)) {
  return Response.json(
    { error: "Depth must be 1, 2 or 3." },
    { status: 400 },
  );
}

const depth = depthParam === undefined ? 2 : Number(depthParam);

  const result = await getEngineMove(fen, depth);

  return Response.json(result);
});
export default api;
