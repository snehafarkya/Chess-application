import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import { GameOver, InvalidInput, engineMove, legalMoves, validateMove } from "./chess.js";

const definition = protoLoader.loadSync(`${import.meta.dir}/../../proto/move_generator.proto`, {
  enums: String,
  defaults: true,
  oneofs: true,
});
const { MoveGenerator } = grpc.loadPackageDefinition(definition).chess.movegen.v1;

// INCIPIT TUT-03
// Convert between the messages of your contract and the values of chess.js.
// Turn the errors of chess.js into gRPC status codes.
// FINIS TUT-03

function toGrpcError(error) {
  if (error instanceof InvalidInput) return { code: grpc.status.INVALID_ARGUMENT, details: error.message };
  if (error instanceof GameOver) return { code: grpc.status.FAILED_PRECONDITION, details: error.message };
  return { code: grpc.status.INTERNAL, details: error.message || "Internal server error" };
}
const server = new grpc.Server();

server.addService(MoveGenerator.service, {
  LegalMoves: (call, callback) => {
    // INCIPIT TUT-03
    try {
    const { fen, from } = call.request;
    const moves = legalMoves(fen, from);
    callback(null, { moves });
    } catch (error) {
      callback(toGrpcError(error));
    }
  },

  ValidateMove: (call, callback) => {
    // INCIPIT TUT-03
    try{
    const { fen, move } = call.request;
    const position = validateMove(fen, move);
    if (position === null) {
      callback(null, { legal: false });
      return;
    }
    callback(null, {
      legal: true,
      fen: position.fen,
      in_check: position.in_check,
      status: position.status,
    });
  }
    catch (error) {
      callback(toGrpcError(error));
    }
  },

  EngineMove: (call, callback) => {
    // INCIPIT TUT-03
    try{
    const { fen, depth } = call.request;
    const result = engineMove(fen, depth);
    callback(null, {
      move: result.move,
      fen: result.position.fen,
      in_check: result.position.in_check,
      status: result.position.status,
    });
    }
    catch (error) {
      callback(toGrpcError(error));
    }
  },
});

const address = process.env.ADDRESS ?? "127.0.0.1:50051";
server.bindAsync(address, grpc.ServerCredentials.createInsecure(), (error) => {
  if (error) throw error;
  console.log(`Move generator listening on ${address}`);
});
