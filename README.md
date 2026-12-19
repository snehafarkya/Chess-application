# ♟️ Chess Application
![Chess application screenshot](public/images/ChessBoard.png)
A web-based chess application developed as part of the Web Engineering portfolio at TU Chemnitz.

The project follows a client-server architecture, using Bun and Hono for the web application server, Caddy as the web server and a gRPC-based MoveGenerator for chess move generation.

**Repository:** [Chess Application](https://github.com/snehafarkya/Chess-application)

## ✨ Features

- Interactive chessboard.
- FEN-based board initialization.
- Game creation and unique game IDs.
- Legal move generation.
- Chess engine integration through gRPC.
- Game status and checkmate detection.
- Custom frontend styling.
- Turn timer with warning and timeout handling.

## 🏗️ Architecture

The application is divided into three main parts:

- **Client View:** Browser-based interface built using HTML, CSS and JavaScript DOM APIs.
- **Web Application Server:** Bun and Hono handle API requests, game state and serialization.
- **MoveGenerator:** gRPC service responsible for chess move generation and engine moves.

Caddy serves the frontend and forwards API requests to the Hono application server.

## 📋 Submission

The project is deployed on GitHub:

[https://github.com/snehafarkya/Chess-application](https://github.com/snehafarkya/Chess-application)

## 🛠️ Requirements

- [Bun](https://bun.com)
- [Caddy](https://caddyserver.com)
- [xh](https://github.com/ducaale/xh) or curl for testing

## 🚀 Running

### 1. Start the web application server

In the first terminal:

```sh
cd web-application-server
bun install
bun run dev
```

It listens on `127.0.0.1:3000` and restarts whenever a file changes.

It starts once `src/controller/api.js` and `src/server-view/serialize.js` exist, which `src/app.js` imports.

### 2. Start the web server

In a second terminal, from the project root:

```sh
caddy run --config web-server/Caddyfile
```

Caddy serves `https://localhost:8443` with its own certificate, which your browser and your HTTP client flag as untrusted.

It forwards every request under `/api/` to the web application server.

Stop either server with `Ctrl+C`.

## 🧪 Testing

Using xh:

```sh
xh get --verify=no https://localhost:8443/api/board/square square==e1
```

Using curl:

```sh
curl -k "https://localhost:8443/api/board/square?square=e1"
```

Note: It is still in progress. 

---

**Developed as part of the Web Engineering portfolio at TU Chemnitz.**