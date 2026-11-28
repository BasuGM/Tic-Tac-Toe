export type Mark = "X" | "O";
export type Board = readonly (Mark | null)[];
export type Mode = "friend" | "cpu";

const lines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];
const moveOrder = [4, 0, 2, 6, 8, 1, 3, 5, 7];

export function winningLine(board: Board) {
  return lines.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]);
}

function otherMark(mark: Mark): Mark {
  return mark === "X" ? "O" : "X";
}

function minimax(board: (Mark | null)[], turn: Mark, remaining: number): number {
  if (winningLine(board)) {
    return turn === "X" ? 10 + remaining : -10 - remaining;
  }
  if (remaining === 0) return 0;

  let best = turn === "O" ? -Infinity : Infinity;
  for (const cell of moveOrder) {
    if (board[cell]) continue;
    board[cell] = turn;
    const score = minimax(board, otherMark(turn), remaining - 1);
    board[cell] = null;
    best = turn === "O" ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

export function chooseCpuMove(board: Board): number {
  const position = [...board];
  const remaining = position.filter((mark) => mark === null).length;
  let best = -Infinity;
  let choice = -1;
  for (const cell of moveOrder) {
    if (position[cell]) continue;
    position[cell] = "O";
    const score = minimax(position, "X", remaining - 1);
    position[cell] = null;
    if (score > best) {
      best = score;
      choice = cell;
    }
  }
  return choice;
}

type Score = Record<Mark | "draw", number>;

function newRound() {
  return { board: Array<null>(9).fill(null), turn: "X" as const, lastMove: null };
}

type Game = {
  mode: Mode;
  board: Board;
  turn: Mark;
  scores: Record<Mode, Score>;
  lastMove: { frequency: number } | null;
};

export const initialGame: Game = {
  ...newRound(),
  mode: "friend",
  scores: {
    friend: { X: 0, draw: 0, O: 0 },
    cpu: { X: 0, draw: 0, O: 0 },
  },
};

export type Action =
  | { type: "mode"; mode: Mode }
  | { type: "restart" }
  | { type: "play"; cell: number }
  | { type: "cpu"; cell: number; board: Board };

export function gameReducer(game: Game, action: Action): Game {
  if (action.type === "mode") {
    return action.mode === game.mode ? game : { ...game, ...newRound(), mode: action.mode };
  }
  if (action.type === "restart") {
    return { ...game, ...newRound() };
  }

  const cpuTurn = game.mode === "cpu" && game.turn === "O";
  if (action.type === "cpu" ? !cpuTurn || action.board !== game.board : cpuTurn) {
    return game;
  }
  if (game.board[action.cell] !== null || winningLine(game.board)) return game;

  const board = [...game.board];
  board[action.cell] = game.turn;
  const won = Boolean(winningLine(board));
  const result = won ? game.turn : board.every(Boolean) ? "draw" : null;
  const lastMove = { frequency: won ? 660 : game.turn === "X" ? 440 : 330 };

  if (!result) {
    return { ...game, board, lastMove, turn: otherMark(game.turn) };
  }

  const score = game.scores[game.mode];
  return {
    ...game,
    board,
    lastMove,
    scores: { ...game.scores, [game.mode]: { ...score, [result]: score[result] + 1 } },
  };
}
