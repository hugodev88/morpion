 "use client";

import { useEffect, useRef, useState } from "react";

import { FloatingTimer } from "../components/game/floating-timer";
import { GameBoard } from "../components/game/game-board";
import { AdvertisementScreen } from "../components/game/advertisement-screen";
import { GameScore } from "../components/game/game-score";
import { GameStatus } from "../components/game/game-status";
import { useMorpion } from "../hooks/use-morpion";
import { BOARD_SIZE } from "../types/game";
import { RootLayout } from "./layout";

const RESULT_DISPLAY_DURATION_MS = 5000;

export default function Home() {
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const game = useMorpion();
  const gameFinished = Boolean(game.winner || game.isDraw);
  const [showAdvertisement, setShowAdvertisement] = useState(false);

  function startNewGame() {
    setShowAdvertisement(false);
    game.reset();
  }

  function undoMove() {
    setShowAdvertisement(false);
    game.undo();
  }

  useEffect(() => {
    if (!gameFinished) return;

    const timeoutId = window.setTimeout(
      () => setShowAdvertisement(true),
      RESULT_DISPLAY_DURATION_MS,
    );

    return () => window.clearTimeout(timeoutId);
  }, [gameFinished]);

  return (
    <RootLayout>
      <main className="game-page">
        <div className="game-content">
          <header className="game-header">
            <p className="eyebrow">Cinq à la suite</p>
            <h1>MORPION</h1>
            <p className="subtitle">Alignez cinq pions pour gagner.</p>
          </header>

          <GameScore scores={game.scores} />
          <GameStatus
            currentPlayer={game.currentPlayer}
            winner={game.winner}
            isDraw={game.isDraw}
          />

          {gameFinished && !showAdvertisement && (
            <div className="game-ending-actions">
              <button
                type="button"
                className="undo-button"
                onClick={undoMove}
                disabled={game.moveCount === 0}
                aria-label="Annuler le dernier coup"
              >
                <span aria-hidden="true">↶</span>
                <span>Annuler</span>
              </button>
              <button
                type="button"
                className="game-ending-play-button"
                onClick={startNewGame}
              >
                PLAY / JOUER / JUGAR
              </button>
            </div>
          )}

          {/* The clock is optional and applies separately to each player's turn. */}
          <label className="timer-setting">
            <span className="timer-label">Chronomètre par tour</span>
            <select
              value={game.turnTimeLimit ?? ""}
              onChange={(event) => {
                const value = event.currentTarget.value;
                game.setTurnTimeLimit(
                  value === "15"
                    ? 15
                    : value === "30"
                      ? 30
                      : value === "45"
                        ? 45
                        : null,
                );
              }}
            >
              <option value="">Sans limite</option>
              <option value="15">15 secondes</option>
              <option value="30">30 secondes</option>
              <option value="45">45 secondes</option>
            </select>
          </label>

          <div className="game-area" ref={gameAreaRef}>
            {game.timeLeft !== null && !gameFinished && (
              <FloatingTimer
                containerRef={gameAreaRef}
                timeLeft={game.timeLeft}
                turnTimedOut={game.turnTimedOut}
              />
            )}
            <section
              className="board-card"
              aria-label={`Plateau de jeu, ${BOARD_SIZE} par ${BOARD_SIZE}`}
            >
              {gameFinished && showAdvertisement ? (
                <AdvertisementScreen onPlayAgain={startNewGame} />
              ) : (
                <GameBoard
                  board={game.board}
                  currentPlayer={game.currentPlayer}
                  lastMove={game.lastMove}
                  winningLine={game.winningLine}
                  disabled={gameFinished}
                  onPlay={game.play}
                />
              )}
            </section>
          </div>

          {gameFinished && showAdvertisement && (
            <div className="game-actions">
              <button
                type="button"
                onClick={undoMove}
                className="undo-button"
                disabled={game.moveCount === 0}
                aria-label="Annuler le dernier coup"
              >
                <span aria-hidden="true">↶</span>
                <span>Annuler</span>
              </button>
            </div>
          )}

          {!gameFinished && (
            <div className="game-actions">
              <button
                type="button"
                onClick={startNewGame}
                className="reset-button"
              >
                Nouvelle partie
              </button>
              <button
                type="button"
                onClick={undoMove}
                className="undo-button"
                disabled={game.moveCount === 0}
                aria-label="Annuler le dernier coup"
              >
                <span aria-hidden="true">↶</span>
                <span>Annuler</span>
              </button>
            </div>
          )}

          <footer className="game-footer">MORPION · CINQ À LA SUITE</footer>
        </div>
      </main>
    </RootLayout>
  );
}