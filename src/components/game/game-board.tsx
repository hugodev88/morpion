"use client";

import { useState, type PointerEvent } from "react";

import {
  BOARD_SIZE,
  type Board,
  type Move,
  type Player,
} from "../../types/game";

type GameBoardProps = {
  board: Board;
  currentPlayer: Player;
  lastMove: Move | null;
  winningLine: Move[] | null;
  disabled: boolean;
  onPlay: (row: number, col: number) => void;
};

const VIEW_SIZE = 604;
const START = 36;
const GAP = 28;
const COORDINATE_MARGIN = 18;
const END = START + GAP * (BOARD_SIZE - 1);
const coordinates = Array.from({ length: BOARD_SIZE }, (_, i) => i);

export function GameBoard({
  board,
  currentPlayer,
  lastMove,
  winningLine,
  disabled,
  onPlay,
}: GameBoardProps) {
  const [hovered, setHovered] = useState<Move | null>(null);

  function getIntersection(event: PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * VIEW_SIZE;
    const y = ((event.clientY - rect.top) / rect.height) * VIEW_SIZE;
    const col = Math.round((x - START) / GAP);
    const row = Math.round((y - START) / GAP);

    if (
      row < 0 ||
      row >= BOARD_SIZE ||
      col < 0 ||
      col >= BOARD_SIZE
    ) {
      return null;
    }

    const targetX = START + col * GAP;
    const targetY = START + row * GAP;

    if (Math.hypot(x - targetX, y - targetY) > GAP * 0.8) return null;

    return { row, col };
  }

  const previewColor = currentPlayer === "blue" ? "#2563eb" : "#dc2626";
  const winningSegment =
    winningLine?.length === 5 ? winningLine : null;

  return (
    <div className="board-wrap">
      <svg
        viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
        className="game-board"
        role="img"
        aria-label="Plateau de morpion de vingt cases sur vingt"
        onPointerMove={(event) => {
          if (disabled) return;
          setHovered(getIntersection(event));
        }}
        onPointerLeave={() => setHovered(null)}
        onPointerDown={(event) => {
          if (disabled) return;

          const intersection = getIntersection(event);
          if (intersection) onPlay(intersection.row, intersection.col);
        }}
      >
        {/* Repeat coordinates on all four edges while keeping them close to the grid. */}
        {coordinates.map((i) => (
          <g key={i}>
            <line
              x1={START + i * GAP}
              y1={START}
              x2={START + i * GAP}
              y2={END}
              stroke="#222222"
              strokeWidth="1"
            />
            <line
              x1={START}
              y1={START + i * GAP}
              x2={END}
              y2={START + i * GAP}
              stroke="#222222"
              strokeWidth="1"
            />
            <text
              x={START + i * GAP}
              y="18"
              fontSize="16"
              fontWeight="700"
              textAnchor="middle"
              fill="#555555"
            >
              {String.fromCharCode(65 + i)}
            </text>
            <text
              x={COORDINATE_MARGIN}
              y={START + i * GAP + 4}
              fontSize="16"
              fontWeight="700"
              textAnchor="middle"
              fill="#555555"
            >
              {i + 1}
            </text>
            <text
              x={START + i * GAP}
              y={VIEW_SIZE - 18}
              fontSize="16"
              fontWeight="700"
              textAnchor="middle"
              fill="#555555"
            >
              {String.fromCharCode(65 + i)}
            </text>
            <text
              x={VIEW_SIZE - COORDINATE_MARGIN}
              y={START + i * GAP + 4}
              fontSize="16"
              fontWeight="700"
              textAnchor="middle"
              fill="#555555"
            >
              {i + 1}
            </text>
          </g>
        ))}

        {hovered && !disabled && (
          <g pointerEvents="none">
            <line
              x1={START}
              y1={START + hovered.row * GAP}
              x2={END}
              y2={START + hovered.row * GAP}
              stroke={previewColor}
              strokeWidth="1.5"
              opacity="0.8"
            />
            <line
              x1={START + hovered.col * GAP}
              y1={START}
              x2={START + hovered.col * GAP}
              y2={END}
              stroke={previewColor}
              strokeWidth="1.5"
              opacity="0.8"
            />
            <circle
              cx={START + hovered.col * GAP}
              cy={START + hovered.row * GAP}
              r="5"
              fill={previewColor}
              opacity="0.5"
            />
          </g>
        )}

        {winningSegment && (
          <g className="winning-sequence" pointerEvents="none">
            <line
              className="winning-line-outline"
              x1={START + winningSegment[0].col * GAP}
              y1={START + winningSegment[0].row * GAP}
              x2={START + winningSegment[4].col * GAP}
              y2={START + winningSegment[4].row * GAP}
              stroke="#ffffff"
              strokeWidth="11"
              strokeLinecap="round"
            />
            <line
              className="winning-line-core"
              x1={START + winningSegment[0].col * GAP}
              y1={START + winningSegment[0].row * GAP}
              x2={START + winningSegment[4].col * GAP}
              y2={START + winningSegment[4].row * GAP}
              stroke="#facc15"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        )}

        {board.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            if (!cell) return null;

            const isLastMove =
              lastMove?.row === rowIndex && lastMove?.col === colIndex;
            const isWinningStone = winningSegment?.some(
              (move) => move.row === rowIndex && move.col === colIndex,
            );

            return (
              <circle
                key={`${rowIndex}-${colIndex}`}
                cx={START + colIndex * GAP}
                cy={START + rowIndex * GAP}
                r="9"
                fill={cell === "blue" ? "#2563eb" : "#dc2626"}
                className={isWinningStone ? "winning-stone" : undefined}
                stroke={isWinningStone ? undefined : isLastMove ? "#111111" : "none"}
                strokeWidth={isWinningStone ? undefined : "2"}
              />
            );
          }),
        )}
      </svg>
    </div>
  );
}