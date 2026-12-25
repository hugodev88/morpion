export type Player = "blue" | "red";

export type Cell = Player | null;

export type Board = Cell[][];

export type Move = {
  row: number;
  col: number;
};

export type MoveHistoryEntry = Move & {
  player: Player;
};

export type GameScores = {
  blue: number;
  red: number;
};

export type TurnTimeLimit = 15 | 30 | 45 | null;

export const BOARD_SIZE = 20;