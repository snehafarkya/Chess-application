# AI Session Export: Portfolio 03 --- Games API and Client View

**Date:** 18 December 2026\
**Project:** TU Chemnitz --- Web Engineering, Portfolio 03\
**Topic:** Games model, server view, Hono controller, client view,
timer, and game-over dialog

## Session goal

Discuss the implementation progress for Portfolio 03, clarify the
engine-move API concept, and review the planned client-side timer and
dialog behaviour. The implementation decisions remain the student's own;
the discussion focused on architecture and concepts rather than
providing a complete assignment solution.

## 1. Games model --- Task 1

The student reported completing the games model. The implementation
includes:

-   Generating a unique game ID with `crypto.randomUUID()`.
-   Storing the game's status, board, and last move.
-   Handling invalid FEN input and reporting specific errors.

## 2. Server view --- Task 2

The student reported completing the server-view serialization function
in `serialize.js`.

The function converts a game into a plain JavaScript object suitable for
returning as JSON from the API.

## 3. Hono controller --- Task 3

The discussion covered the responsibilities of the Hono controller and
the expected API operations:

  -------------------------------------------------------------------------------
  Endpoint                                    Purpose
  ------------------------------------------- -----------------------------------
  `POST /api/games`                           Create a game, optionally using a
                                              supplied FEN. If no FEN is
                                              supplied, use the standard starting
                                              position.

  `GET /api/games/{id}`                       Retrieve a game by its ID.

  `GET /api/games/{id}/legal-moves?from=g1`   Retrieve legal moves for the piece
                                              on the requested square.

  `POST /api/games/{id}/moves`                Submit a player's move, such as
                                              `from`, `to`, and optional
                                              `promotion`.

  `POST /api/games/{id}/engine-move`          Ask the engine to calculate and
                                              make a move, optionally accepting a
                                              search `depth`.
  -------------------------------------------------------------------------------

### Engine-move concept

The engine-move endpoint is different from the normal player-move
endpoint:

1.  The client requests an engine move for a particular game.
2.  The controller receives the HTTP request and identifies the game.
3.  The games model obtains the current game state.
4.  The model communicates with the existing gRPC MoveGenerator service
    from Portfolio 02.
5.  The MoveGenerator calculates a move.
6.  The games model applies the returned move and updates the game
    state.
7.  The controller returns the updated serialized game.

The engine-move endpoint should make the engine's move, rather than
merely return a suggested move.

### Search depth

The optional `depth` parameter controls how many half-moves (plies) the
engine searches ahead. Greater depth can improve the quality of the
decision, but generally requires more computation. The accepted range
and default should be consistent with the existing MoveGenerator
interface.

### Architectural separation

-   **Hono controller:** HTTP request/response handling.
-   **Games model:** Game state and operations that change it.
-   **gRPC MoveGenerator:** Engine move calculation.
-   **Server view:** Converts the game state into a plain
    JSON-compatible object.

## 4. Client view --- Task 4

The student plans to implement the client view using the DOM API and
Fetch API.

The discussed responsibilities include:

-   Constructing the board and page elements using JavaScript DOM
    methods.
-   Rendering pieces and board state received from the backend.
-   Handling user interactions, including selecting pieces and
    destinations.
-   Fetching legal moves and submitting moves to the API.
-   Handling loading states, HTTP errors, and server/network failures.
-   Automatically requesting the engine's move after the human player's
    move.
-   Customizing the existing `style.css` to create a more interactive
    visual design.

The frontend should not independently implement chess rules. The backend
remains the authority for legal moves and game state.

## 5. Additional feature: 90-second turn timer

The student plans to add a time constraint so a human turn cannot
continue indefinitely.

The agreed behaviour discussed:

  -----------------------------------------------------------------------
  Time elapsed during the human turn  Behaviour
  ----------------------------------- -----------------------------------
  0--59 seconds                       Normal status message

  60--89 seconds                      Update the status text with a
                                      warning that 30 seconds remain.

  90 seconds                          Mark the game as timed out and show
                                      the game-over dialog.
  -----------------------------------------------------------------------

The 60-second warning does **not** open a dialog. It only changes the
existing status text, for example:

> Hurry up! You have 30 seconds remaining.

At 90 seconds, the game ends and the dialog reports that Black wins on
time.

### Timer implementation considerations

-   Keep timer callbacks separate from `updateStatus()`.
-   Clear scheduled callbacks after a successful human move or when the
    game ends.
-   Do not reset the timer merely because a player clicks a square or
    attempts an invalid move.
-   Start a fresh timer when the human's next turn begins.
-   Pause the human timer while the engine is taking its turn.
-   Ensure an old timer cannot affect a subsequent turn or a newly
    started game.
-   Ensure the timeout is handled only once.

A frontend-only timer is suitable as a user-interface enhancement for a
simple portfolio project. If timeout must be authoritative, the backend
should also track and enforce the deadline; otherwise a client could
bypass the timer.

## 6. Game-over dialog

The student shared a JavaScript function that dynamically creates a
native HTML `<dialog>` element when `timedOut` becomes true.

The discussion identified these improvements:

1.  Avoid creating and appending a new dialog every time
    `updateStatus()` runs.
2.  Create the dialog once and reuse it.
3.  Separate status updates from dialog creation and display.
4.  Check `dialog.open` before calling `showModal()`.
5.  Set the dialog's `textContent` before appending the close button,
    because setting `textContent` replaces existing child nodes.

Suggested separation of responsibilities:

  -----------------------------------------------------------------------
  Function                            Responsibility
  ----------------------------------- -----------------------------------
  `updateStatus()`                    Update the normal status text.

  `createDialog()`                    Create the dialog and its controls
                                      once.

  `showTimeoutDialog()`               Open the existing dialog.

  `handleTimeout()`                   Set the timeout state and trigger
                                      the game-over behaviour.
  -----------------------------------------------------------------------

The 60-second warning should remain an inline status message. The modal
dialog is reserved for the actual timeout.

## 7. Features reported as implemented

The student reported that the chessboard is working and that the current
implementation includes:

-   Specific error messages for invalid FEN strings.
-   A default starting position when no FEN is entered.
-   Error messages for server errors.
-   Game-over/checkmate notices.
-   A customized CSS design.
-   A games model and serialization function.
-   The Task 3 controller implementation.

The student also reported pushing the code to GitHub.

These details are based on the student's description during this
session; the repository and implementation were not independently
inspected in this discussion.


