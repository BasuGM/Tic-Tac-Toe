import assert from "node:assert/strict";
import test from "node:test";

import { chooseCpuMove, gameReducer, initialGame, winningLine } from "../app/game.ts";

const play = (game, ...cells) =>
  cells.reduce((state, cell) => gameReducer(state, { type: "play", cell }), game);

const setMode = (game, mode) => gameReducer(game, { type: "mode", mode });
const restart = (game) => gameReducer(game, { type: "restart" });

test("a win and a draw score once, and the scoreboards stay separate", () => {
  const win = play(initialGame, 0, 3, 1, 4, 2);
  assert.deepEqual(winningLine(win.board), [0, 1, 2]);
  assert.equal(play(win, 8), win);

  const nextRound = restart(win);
  assert.ok(nextRound.board.every((cell) => cell === null));
  const draw = play(nextRound, 0, 1, 2, 4, 3, 5, 7, 6, 8);
  assert.equal(winningLine(draw.board), undefined);
  assert.ok(draw.board.every(Boolean));
  assert.deepEqual(draw.scores.friend, { X: 1, draw: 1, O: 0 });

  const solo = setMode(draw, "cpu");
  assert.deepEqual(solo.scores.cpu, { X: 0, draw: 0, O: 0 });
  assert.deepEqual(setMode(solo, "friend").scores.friend, draw.scores.friend);
});

test("restarting or switching modes invalidates a pending CPU move", () => {
  const thinking = play(setMode(initialGame, "cpu"), 0);
  const pending = { type: "cpu", cell: chooseCpuMove(thinking.board), board: thinking.board };
  const restarted = play(restart(thinking), 0);
  const switched = setMode(thinking, "friend");

  assert.equal(gameReducer(restarted, pending), restarted);
  assert.equal(gameReducer(switched, pending), switched);
  assert.equal(play(thinking, 1), thinking);
});

test("minimax never loses across all possible human move sequences", () => {
  const outcomes = new Set();

  function explore(game) {
    const line = winningLine(game.board);
    if (line || game.board.every(Boolean)) {
      const outcome = line ? game.board[line[0]] : "draw";
      assert.notEqual(outcome, "X");
      outcomes.add(outcome);
      return;
    }

    if (game.turn === "O") {
      const position = [...game.board];
      const cell = chooseCpuMove(game.board);
      assert.deepEqual(game.board, position);
      assert.equal(game.board[cell], null);
      explore(gameReducer(game, { type: "cpu", cell, board: game.board }));
      return;
    }

    game.board.forEach((mark, cell) => {
      if (mark === null) explore(play(game, cell));
    });
  }

  explore(setMode(initialGame, "cpu"));
  assert.deepEqual(outcomes, new Set(["O", "draw"]));
});
