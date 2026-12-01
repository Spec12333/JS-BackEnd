# TCP Tic-Tac-Toe

A two-player terminal game built with Node.js and the built-in `node:net` module.
The server owns the board, assigns player symbols, validates moves, and broadcasts
the result. Each player connects through a separate command-line client.

## Features

- Two simultaneous players, assigned `X` and `O` in connection order.
- Server-side turn, cell range, and occupied-cell checks.
- Win detection across rows, columns, and diagonals.
- Draw detection when the board is full.
- Automatic board reset after each win or draw, with `X` moving first.
- Board rendering in the terminal.
- Opponent disconnect notifications and reassignment of the remaining player to `X`.
- Newline-delimited TCP messages with buffering on both sides.

## Requirements

- Node.js.
- Three terminal sessions: one server and two clients.

There are no external dependencies or installation steps with npm.

## Run the game

From the repository root, start the server in the first terminal:

```bash
cd tic-tac-toe-game
node server.js
```

Expected output:

```text
Server is listening on port: 8000
```

In each of two additional terminals, run:

```bash
cd tic-tac-toe-game
node client.js
```

The first client receives `SYMBOL|X`, and the second receives `SYMBOL|O`. The initial
round starts when the second player connects. A third connection is rejected while
both player slots are occupied.

The client connects to the local machine on port `8000`. Both files contain a
hardcoded `PORT` constant; change both values together to use another port. To
connect to a server on another machine, add its address as the `host` option in the
client's `net.createConnection()` call.

## How to play

Cells use zero-based indexes:

```text
 0 | 1 | 2
-----------
 3 | 4 | 5
-----------
 6 | 7 | 8
```

When the server announces your turn, type `MOVE|<index>` and press Enter. For
example, `X` can take the center cell with:

```text
MOVE|4
```

The board is then displayed in both clients:

```text
 . | . | .
-----------
 . | X | .
-----------
 . | . | .
```

Empty cells appear as dots. `TURN|O` indicates that `O` moves next. Enter the full
command, including `MOVE|`; a cell number alone is not accepted.

The first player to complete a row, column, or diagonal wins. The server sends
`WIN|X` or `WIN|O`; a full board without a winner produces `DRAW`. The next round
starts immediately, so the final board is followed by a cleared board and `TURN|X`.

Use Ctrl+C to stop a client or the server. When one player disconnects, the server
resets the board, notifies the remaining player with `OPPONENT_LEFT`, and assigns
that player `X`.

## TCP protocol

Each message ends with a newline (`\n`). Both server and client keep a buffer and
process complete lines, retaining any partial message for the next TCP data event.
This supports messages arriving in pieces or multiple messages arriving together.

### Client to server

| Message | Meaning |
| --- | --- |
| `MOVE|0` through `MOVE|8` | Attempt to place the player's symbol in a cell |

Commands are case-sensitive. The client appends the newline automatically.

### Server to client

| Message | Meaning |
| --- | --- |
| `SYMBOL|X` / `SYMBOL|O` | Your assigned symbol |
| `BOARD|_,_,_,_,X,_,_,_,_` | Nine comma-separated cells in row order; `_` means empty |
| `TURN|X` / `TURN|O` | The player who moves next |
| `WIN|X` / `WIN|O` | Winner of the round |
| `DRAW` | The round ended in a draw |
| `REJECTED|game not started` | A move was submitted before the initial round started |
| `REJECTED|not your turn` | The other player must move first |
| `REJECTED|Invalid place` | The cell is not an integer from 0 to 8 |
| `REJECTED|the place is already used` | The selected cell is occupied |
| `INVALID COMMAND` | The command name is not `MOVE` |
| `OPPONENT_LEFT` | The other player disconnected |
| `There are already 2 players in game please try later` | Both slots are occupied; the connection is closed |

The client renders `BOARD` messages and prints all other messages as received.

## Project structure

```text
tic-tac-toe-game/
├── server.js # TCP server, player connections, board state, and game rules
├── client.js # TCP client, terminal input, and board rendering
└── README.md
```

## Current limitations

The server hosts a single game in memory, with no accounts, matchmaking, score
history, or persistence. There is no automated test suite.

After a disconnect, the reset function immediately marks the game as active, even
with only one player connected. The remaining player can therefore submit a move
before a replacement joins; the replacement receives the existing board and a new
`TURN|X` announcement. Waiting for a replacement before making a move avoids this
state mismatch.

If startup fails with `EADDRINUSE`, another process is already using port `8000`.
The repository's e-commerce API and TCP chat also use that port by default.
