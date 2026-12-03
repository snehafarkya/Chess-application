import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import Board from "./board.js";
import {MoveGeneratorError} from "../errors.js";

const definition = protoLoader.loadSync(`${import.meta.dir}/../../../proto/move_generator.proto`, {
  enums: String,
  defaults: true,
  oneofs: true,
});
const { MoveGenerator } = grpc.loadPackageDefinition(definition).chess.movegen.v1;

const client = new MoveGenerator(process.env.MOVE_GENERATOR ?? "127.0.0.1:50051", grpc.credentials.createInsecure());


// INCIPIT TUT-03
// Export one function per procedure for the controller.
// Convert its parameters into the messages of your contract and the response back into plain values.
// Turn gRPC status codes into errors of your model.
// FINIS TUT-03
export function legalMoves(fen, from) {
    Board.parse(fen); // Validate the FEN string before making the gRPC call
    const request = { fen, from };
    return new Promise((resolve, reject) => {
        client.LegalMoves(request, (error, response) => {
          if (error) {
       reject(toModelError(error));
        return;
      }
      resolve(response.moves);
        });
    });
}

export function validateMove(fen, move) {
    Board.parse(fen); // Validate the FEN string before making the gRPC call
    const request = { fen, move };
    return new Promise((resolve, reject) => {
        client.ValidateMove(request, (error, response) => {
            if(error){
                reject(toModelError(error));
                return;
            }
        resolve(response);

        })
    });
}

export function getEngineMove(fen, depth) {
    Board.parse(fen); // Validate the FEN string before making the gRPC call
    const request = { fen, depth };
    return new Promise((resolve,reject)=>{
        client.EngineMove(request, (error, response) => {
            if(error){
                reject(toModelError(error));
                return;
            }
            resolve(response);
        })
    })
}

function toModelError(error) {
  let status = 500;

  switch (error.code) {
    case grpc.status.INVALID_ARGUMENT:
      status = 400;
      break;

    case grpc.status.FAILED_PRECONDITION:
      status = 409;
      break;

    case grpc.status.UNAVAILABLE:
      status = 503;
      break;
  }

  return new MoveGeneratorError(error.details || error.message, status);
}