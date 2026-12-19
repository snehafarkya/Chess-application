import { Hono } from "hono";
import api from "./controller/api.js";
import games from "./controller/games.js";
import { FenError, MoveGeneratorError, InvalidBodyError, IllegalMoveError, GameFinishedError, GameNotFoundError } from "./errors.js";
import { serializeError, serializeFenError } from "./server-view/serialize.js";

export const app = new Hono();

app.route("/api", api);
app.route("/api/games", games);

app.onError((error, c) => {
  if (error instanceof FenError) {
    return c.json(serializeFenError(error), 400);
  }

  if (error instanceof InvalidBodyError) {
    return c.json(serializeError(error), 400);
  }

  if (error instanceof GameNotFoundError) {
    return c.json(serializeError(error), 404);
  }

  if (error instanceof IllegalMoveError) {
    return c.json(serializeError(error), 400);
  }

  if (error instanceof GameFinishedError) {
    return c.json(serializeError(error), 409);
  }

  if (error instanceof MoveGeneratorError) {
    return c.json(serializeError(error), error.status ?? 500);
  }

  console.error(error);
  return c.json(serializeError(error), 500);
});
