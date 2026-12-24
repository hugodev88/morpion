"use client";

import { GameBoard } from "../components/game/game-board";
import { GameScore } from "../components/game/game-score";
import { GameStatus } from "../components/game/game-status";
import { useMorpion } from "../hooks/use-morpion";
import { BOARD_SIZE } from "../types/game";
import { RootLayout } from "./layout";

export default function Home() {
  const game = useMorpion();
  const gameFinished = Boolean(game.winner || game.isDraw);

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
            timeLeft={game.timeLeft}
            turnTimedOut={game.turnTimedOut}
          />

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

          <section
            className="board-card"
            aria-label={`Plateau de jeu, ${BOARD_SIZE} par ${BOARD_SIZE}`}
          >
            <GameBoard
              board={game.board}
              currentPlayer={game.currentPlayer}
              lastMove={game.lastMove}
              winningLine={game.winningLine}
              disabled={gameFinished}
              onPlay={game.play}
            />
          </section>

          <div className="game-actions">
            <button type="button" onClick={game.reset} className="reset-button">
              Nouvelle partie
            </button>
          </div>

          <footer className="game-footer">MORPION · CINQ À LA SUITE</footer>
        </div>
      </main>
    </RootLayout>
  );
}