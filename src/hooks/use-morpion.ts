"use client";

import { useEffect, useRef, useState } from "react";

import {
  createBoard,
  getWinningLine,
  isBoardFull,
} from "../lib/game-engine";
import {
  type Board,
  type GameScores,
  type Move,
  type MoveHistoryEntry,
  type Player,
  type TurnTimeLimit,
} from "../types/game";

export function useMorpion() {
  const [board, setBoard] = useState<Board>(createBoard);
  const [currentPlayer, setCurrentPlayer] = useState<Player>("blue");
  const [winner, setWinner] = useState<Player | null>(null);
  const [isDraw, setIsDraw] = useState(false);
  const [lastMove, setLastMove] = useState<Move | null>(null);
  const [moveHistory, setMoveHistory] = useState<MoveHistoryEntry[]>([]);
  const [winningLine, setWinningLine] = useState<Move[] | null>(null);
  const [turnTimeLimit, setTurnTimeLimit] = useState<TurnTimeLimit>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [turnTimedOut, setTurnTimedOut] = useState(false);
  const timeLeftRef = useRef<number | null>(null);
  const [scores, setScores] = useState<GameScores>({
    blue: 0,
    red: 0,
  });

  useEffect(() => {
    if (turnTimeLimit === null || winner || isDraw) return;

    const intervalId = window.setInterval(() => {
      const remaining = timeLeftRef.current;
      if (remaining === null) return;

      if (remaining <= 1) {
        // A timeout passes the turn and gives the next player a fresh countdown.
        timeLeftRef.current = turnTimeLimit;
        setTimeLeft(turnTimeLimit);
        setCurrentPlayer((player) => (player === "blue" ? "red" : "blue"));
        setTurnTimedOut(true);
        return;
      }

      timeLeftRef.current = remaining - 1;
      setTimeLeft(remaining - 1);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [turnTimeLimit, winner, isDraw]);

  function configureTimer(timeLimit: TurnTimeLimit) {
    setTurnTimeLimit(timeLimit);
    timeLeftRef.current = timeLimit;
    setTimeLeft(timeLimit);
    setTurnTimedOut(false);
  }

  function play(row: number, col: number) {
    if (winner || isDraw || !board[row] || board[row][col] !== null) return;

    const nextBoard = board.map((line) => [...line]);
    nextBoard[row][col] = currentPlayer;

    const move = { row, col };

    setBoard(nextBoard);
    setLastMove(move);
    setMoveHistory((history) => [...history, { ...move, player: currentPlayer }]);
    // Every valid move starts a new countdown for the opposing player.
    timeLeftRef.current = turnTimeLimit;
    setTimeLeft(turnTimeLimit);
    setTurnTimedOut(false);

    const winningLine = getWinningLine(nextBoard, move, currentPlayer);

    if (winningLine) {
      setWinner(currentPlayer);
      setWinningLine(winningLine);
      setScores((previous) => ({
        ...previous,
        [currentPlayer]: previous[currentPlayer] + 1,
      }));
      return;
    }

    if (isBoardFull(nextBoard)) {
      setIsDraw(true);
      return;
    }

    setCurrentPlayer(currentPlayer === "blue" ? "red" : "blue");
  }

  function reset() {
    setBoard(createBoard());
    setCurrentPlayer("blue");
    setWinner(null);
    setIsDraw(false);
    setLastMove(null);
    setMoveHistory([]);
    setWinningLine(null);
    timeLeftRef.current = turnTimeLimit;
    setTimeLeft(turnTimeLimit);
    setTurnTimedOut(false);
  }

  function undo() {
    if (moveHistory.length === 0) return;

    const removedMove = moveHistory[moveHistory.length - 1];
    const remainingHistory = moveHistory.slice(0, -1);
    const nextBoard = board.map((line) => [...line]);
    nextBoard[removedMove.row][removedMove.col] = null;

    setBoard(nextBoard);
    setMoveHistory(remainingHistory);
    setLastMove(
      remainingHistory.length > 0
        ? {
            row: remainingHistory[remainingHistory.length - 1].row,
            col: remainingHistory[remainingHistory.length - 1].col,
          }
        : null,
    );
    setCurrentPlayer(removedMove.player);
    setWinner(null);
    setIsDraw(false);
    setWinningLine(null);
    timeLeftRef.current = turnTimeLimit;
    setTimeLeft(turnTimeLimit);
    setTurnTimedOut(false);
  }

  return {
    board,
    currentPlayer,
    winner,
    isDraw,
    lastMove,
    winningLine,
    turnTimeLimit,
    setTurnTimeLimit: configureTimer,
    timeLeft,
    turnTimedOut,
    scores,
    moveCount: moveHistory.length,
    play,
    reset,
    undo,
  };
}