# Rally Grid

Rally Grid is a local tic-tac-toe game built with the Next.js App Router and TypeScript. Play with someone on the same device or challenge the minimax CPU. The original [Rally Grid game](../rally/dist/index.html) served as the visual and gameplay reference.

## Screenshots

**Desktop.** A completed two-player round with the winning row, scoreboard, and next-round control visible.

![Desktop Rally Grid with three lime X marks highlighted across the top row and the scoreboard beside the board](docs/screenshots/desktop.jpg)

**Mobile.** A round against the CPU with the scoreboard and controls stacked below the board.

![Mobile Rally Grid with a lime X and an orange O on the board and the CPU mode selected below it](docs/screenshots/mobile.jpg)

## Run locally

Install Node.js 20.9 or newer with npm. From the workspace root, run:

```sh
cd rally-next
npm ci
NEXT_TELEMETRY_DISABLED=1 npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Press **Ctrl+C** in the terminal to stop the server. If port 3000 is occupied, run `NEXT_TELEMETRY_DISABLED=1 npm run dev -- --port 3001` and open [http://localhost:3001](http://localhost:3001).

Dependency installation may need internet access. After setup, the app runs offline on localhost. Game state stays in the browser, typography uses system fonts, and sound effects use the Web Audio API.

## Play a round

- Choose **2 Players** to alternate turns on one device or **vs CPU** to play as X against the computer. X opens every round.
- Select an empty cell to place a mark. Three in a row wins and highlights the winning cells. A full board without a winner is a draw.
- Use **Restart round** to clear an unfinished round or **Next round** after a result. Both preserve scores. Switching modes starts a fresh board and restores that mode's scoreboard. Reloading resets both scoreboards.
- Use **Tab** to enter or leave the board, the arrow keys to move between cells, and **Enter** or **Space** to play. Each cell has a row, column, and occupancy label. A live region announces the turn or result.
- Sound starts off. Toggle it in the header. Mark animations respect the system's reduced-motion preference.

## Build and preview

Run the production build from `rally-next/`:

```sh
NEXT_TELEMETRY_DISABLED=1 npm run build
```

The build checks TypeScript and writes the static export to `out/`. With Python 3 installed, preview the export over local HTTP:

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory out
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173).

## Source map

- [Game rules and minimax](app/game.ts) handle legal moves, winning lines, scores, and CPU move selection. The CPU searches future positions and chooses the best available outcome.
- [Game UI](app/rally-grid.tsx) renders the board and controls, handles keyboard input and sound, and schedules CPU moves. Switching modes or restarting clears the pending timer. The reducer also checks the board associated with each CPU move before accepting it.
- [Styles](app/globals.css) control the arcade theme, board sizing, and responsive layout. Desktop uses a compact layout below 850 CSS pixels in height. At widths of 700 CSS pixels and below, the scoreboard and controls stack below the board.

## Verify a change

Run the production build, then use the browser for these checks. Cell names below use columns A–C from left to right and rows 1–3 from top to bottom.

| Check | Steps and expected result |
| --- | --- |
| Win | In **2 Players**, play A1, A2, B1, B2, C1. X wins, the top row highlights, and X's score increases once. **Next round** clears the board and advances the round number. |
| Draw | On a fresh board, play A1, B1, C1, B2, A2, C2, B3, A3, C3. **Round drawn** appears and the draw count increases. |
| Restart and mode switch | Place a mark and restart. The board clears and the score stays the same. In solo mode, place X and switch to **2 Players** while the CPU is thinking. No delayed O appears, and switching back restores the solo scoreboard. |
| Solo result | On a fresh solo board, play A1, B1, A2, waiting for O after each move. The CPU wins and only the solo O score increases. |
| Keyboard | Tab to the board, move with the arrow keys, and place a mark with Space or Enter. Check that focus is visible on the board and the mode and round controls. |
| Layout | At 701 × 580, 1280 × 580, and 1280 × 850 CSS pixels, check that the full board, status, scoreboard, controls, tip, and footer fit without scrolling. At 390 px wide, check that the controls stack below the board. At 701 × 390, scroll to the controls and footer. |
