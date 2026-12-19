import { Hono } from "hono";
import {createGame,getGame, getGameLegalMoves, playEngineMove, playMove
} from "../model/games.js";
import {InvalidBodyError} from "../errors.js";
import {serializeGame} from "../server-view/serialize.js";
const games = new Hono();

// INCIPIT Task 3.1
async function readJsonObject(c) {
    const text = await c.req.text();
    if (text==="") {
        return {};
    }
    let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new InvalidBodyError("Request body must contain valid JSON");
  }

  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw new InvalidBodyError();
  }

  return body;
}

games.post("/", async (c) => {
    const body = await readJsonObject(c);
    if(body.fen !== undefined && typeof body.fen !== "string"){
        throw new InvalidBodyError("Field 'fen' must be a string");
        
    }
     const game = await createGame(body.fen);
  c.header("Location", `/api/games/${game.id}`);
  return c.json(serializeGame(game), 201);
});

games.get("/:id", (c) => {
  return c.json(serializeGame(getGame(c.req.param("id"))));
});

games.get("/:id/legal-moves", async (c) => {
  const from = c.req.query("from");
  const moves = await getGameLegalMoves(c.req.param("id"), from);
  return c.json(moves);
});

games.post("/:id/moves", async (c) => {
    const body = await readJsonObject(c);

    if(
    typeof body.from !== "string" ||
    typeof body.to !== "string" ||
    (body.promotion !== undefined &&
      body.promotion !== null &&
      typeof body.promotion !== "string")
  ) {
    throw new InvalidBodyError("A move needs string from and to fields");
  }
    const game = await playMove(c.req.param("id"), {
    from: body.from,
    to: body.to,
    promotion: body.promotion ?? null,
  });

  return c.json(serializeGame(game));
});

games.post("/:id/engine-move", async (c) => {
  const body = await readJsonObject(c);

  if (body.depth !== undefined && !Number.isInteger(body.depth)) {
    throw new InvalidBodyError("The depth field must be an integer");
  }

  const game = await playEngineMove(c.req.param("id"), body.depth);
  return c.json(serializeGame(game));
});
// FINIS Task 3.1

export default games;
