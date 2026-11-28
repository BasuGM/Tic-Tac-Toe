"use client";

import { useEffect, useEffectEvent, useReducer, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { chooseCpuMove, gameReducer, initialGame, winningLine } from "./game";

function playTone(audio: AudioContext, frequency: number) {
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const now = audio.currentTime;

  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.05, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.13);
}

export default function RallyGrid() {
  const [game, dispatch] = useReducer(gameReducer, initialGame);
  const [sound, setSound] = useState(false);
  const [focusedCell, setFocusedCell] = useState(0);
  const audio = useRef<AudioContext | null>(null);
  const cells = useRef<Array<HTMLButtonElement | null>>([]);
  const { board, turn, mode, lastMove } = game;
  const line = winningLine(board);
  const finished = Boolean(line) || board.every(Boolean);
  const cpuTurn = mode === "cpu" && turn === "O";
  const score = game.scores[mode];
  const total = score.X + score.draw + score.O;
  const round = String(total + (finished ? 0 : 1)).padStart(2, "0");
  const player = cpuTurn ? "CPU" : `Player ${turn}`;
  const status = line
    ? `${player} wins!`
    : finished
      ? "Round drawn"
      : cpuTurn
        ? "CPU is thinking…"
        : `${player}’s turn`;

  useEffect(() => {
    if (!cpuTurn || finished) return;

    const timer = window.setTimeout(() => {
      dispatch({ type: "cpu", cell: chooseCpuMove(board), board });
    }, 370);
    return () => window.clearTimeout(timer);
  }, [board, cpuTurn, finished]);

  const playMoveSound = useEffectEvent((frequency: number) => {
    if (sound && audio.current?.state === "running") {
      playTone(audio.current, frequency);
    }
  });

  useEffect(() => {
    if (lastMove) playMoveSound(lastMove.frequency);
  }, [lastMove]);

  async function toggleSound() {
    if (sound) {
      setSound(false);
      return;
    }

    if (!window.AudioContext) return;
    try {
      audio.current ??= new AudioContext();
      await audio.current.resume();
      setSound(true);
      playTone(audio.current, 440);
    } catch {
      setSound(false);
    }
  }

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    switch (event.key) {
      case "ArrowLeft":
        if (index % 3 > 0) next -= 1;
        break;
      case "ArrowRight":
        if (index % 3 < 2) next += 1;
        break;
      case "ArrowUp":
        if (index >= 3) next -= 3;
        break;
      case "ArrowDown":
        if (index < 6) next += 3;
        break;
      default:
        return;
    }
    event.preventDefault();
    cells.current[next]?.focus();
  }

  return (
    <>
      <header>
        <div className="bar">
          <a href="./" className="brand"><i className="stripes" aria-hidden="true" />RALLY GRID</a>
          <button id="sound" type="button" aria-pressed={sound} onClick={toggleSound}>
            <span aria-hidden="true">♪ &nbsp;</span> Sound {sound ? "on" : "off"}
          </button>
        </div>
      </header>

      <main>
        <div className="heading">
          <div className="eyebrow"><i aria-hidden="true" /> TABLETOP ARCADE</div>
          <h1>TIC-TAC-TOE<span>.</span></h1>
        </div>

        <div className="layout">
          <section className="arena" aria-label="Game board">
            <div className="arenaHead">
              <b><span className="signal" aria-hidden="true" /> LIVE BOARD</b>
              <span>ROUND {round}</span>
            </div>
            <div className="board" role="group" aria-label="Cells. Use arrow keys to move and Enter or Space to play.">
              {board.map((mark, index) => {
                const unavailable = Boolean(mark) || finished || cpuTurn;
                return (
                  <button
                    key={index}
                    ref={(button) => { cells.current[index] = button; }}
                    type="button"
                    className={line?.includes(index) ? "cell win" : "cell"}
                    aria-label={`Row ${Math.floor(index / 3) + 1}, column ${index % 3 + 1}, ${mark ?? "empty"}`}
                    aria-disabled={unavailable}
                    tabIndex={index === focusedCell ? 0 : -1}
                    onFocus={() => setFocusedCell(index)}
                    onKeyDown={(event) => moveFocus(event, index)}
                    onClick={() => {
                      if (!unavailable) dispatch({ type: "play", cell: index });
                    }}
                  >
                    {mark && <span className={`mark ${mark}`} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            <div className={turn === "O" ? "status orange" : "status"} role="status" aria-atomic="true">
              <i aria-hidden="true" /><strong>{status}</strong>
            </div>
          </section>

          <aside>
            <section className="panel" aria-labelledby="scoreboard-title">
              <h2 id="scoreboard-title"><span className="icon" aria-hidden="true">☷</span> SCOREBOARD</h2>
              <div className="scores">
                <div><span className="symbol x" aria-hidden="true">×</span><b>{score.X}</b><small>Player X</small></div>
                <div><span className="symbol tie" aria-hidden="true">=</span><b>{score.draw}</b><small>Draws</small></div>
                <div><span className="symbol o" aria-hidden="true">○</span><b>{score.O}</b><small>{mode === "cpu" ? "CPU (O)" : "Player O"}</small></div>
              </div>
            </section>

            <section className="panel controls" aria-labelledby="setup-title">
              <h2 id="setup-title"><span className="icon" aria-hidden="true">⚙</span> MATCH SETUP</h2>
              <div className="mode-label" id="mode-label">Game mode</div>
              <div className="modes" role="group" aria-labelledby="mode-label">
                <button type="button" aria-pressed={mode === "friend"} onClick={() => dispatch({ type: "mode", mode: "friend" })}>
                  <span aria-hidden="true">♧ &nbsp;</span> 2 Players
                </button>
                <button type="button" aria-pressed={mode === "cpu"} onClick={() => dispatch({ type: "mode", mode: "cpu" })}>
                  <span aria-hidden="true">▣ &nbsp;</span> vs CPU
                </button>
              </div>
              <hr />
              <button id="restart" type="button" onClick={() => dispatch({ type: "restart" })}>
                <span aria-hidden="true">{finished ? "→" : "↻"} &nbsp;</span> {finished ? "Next round" : "Restart round"}
              </button>
            </section>

            <section className="tip">
              <div className="mini" aria-hidden="true">
                {Array.from({ length: 9 }, (_, index) => <span key={index}>{index % 4 === 0 ? "×" : ""}</span>)}
              </div>
              <div>
                <h3>THREE IN A ROW</h3>
                <p>Line up three marks across, down, or diagonally to win.</p>
              </div>
            </section>
          </aside>
        </div>

        <footer>
          <span>RALLY GRID <i>/</i> CLASSIC SERIES</span>
          <span className="checks" aria-hidden="true" />
        </footer>
      </main>
    </>
  );
}
