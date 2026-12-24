import {
  BOARD_SIZE,
  type Board,
  type Move,
  type Player,
} from "../types/game";

export function createBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => null),
  );
}

export function getWinningLine(
  board: Board,
  move: Move,
  player: Player,
): Move[] | null {
  const directions: [number, number][] = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];

  for (const [rowDirection, colDirection] of directions) {
    // Collect the contiguous stones on each side of the latest move.
    const before: Move[] = [];
    const after: Move[] = [];

    for (const sign of [-1, 1]) {
      let row = move.row + rowDirection * sign;
      let col = move.col + colDirection * sign;

      while (
        row >= 0 &&
        row < BOARD_SIZE &&
        col >= 0 &&
        col < BOARD_SIZE &&
        board[row][col] === player
      ) {
        const point = { row, col };
        if (sign < 0) {
          before.push(point);
        } else {
          after.push(point);
        }
        row += rowDirection * sign;
        col += colDirection * sign;
      }
    }

    const line = [...before.reverse(), move, ...after];
    if (line.length >= 5) {
      // Keep the highlighted segment to exactly five stones, including this move.
      const moveIndex = before.length;
      const start = Math.max(0, Math.min(moveIndex - 2, line.length - 5));
      return line.slice(start, start + 5);
    }
  }

  return null;
}

export function isBoardFull(board: Board): boolean {
  return board.every((row) => row.every((cell) => cell !== null));
}