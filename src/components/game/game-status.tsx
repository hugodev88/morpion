import type { Player } from "../../types/game";

type GameStatusProps = {
  currentPlayer: Player;
  winner: Player | null;
  isDraw: boolean;
  timeLeft: number | null;
  turnTimedOut: boolean;
};

export function GameStatus({
  currentPlayer,
  winner,
  isDraw,
  timeLeft,
  turnTimedOut,
}: GameStatusProps) {
  if (winner) {
    return (
      <div className="game-status game-status-winner" role="status">
        <h2>Victoire !</h2>
        <p>Le joueur {winner === "blue" ? "BLEU" : "ROUGE"} a gagné.</p>
      </div>
    );
  }

  if (isDraw) {
    return (
      <div className="game-status game-status-draw" role="status">
        <h2>Match nul !</h2>
      </div>
    );
  }

  return (
    <div className="game-status game-status-turn" role="status">
      <div className="turn-status-copy">
        <span
          className={`player-indicator player-indicator-${currentPlayer}`}
          aria-hidden="true"
        />
        <span>
          Au tour du joueur {currentPlayer === "blue" ? "BLEU" : "ROUGE"}
        </span>
      </div>
      {timeLeft !== null && (
        <span className="timer-countdown" aria-live="off">
          {turnTimedOut ? "Temps écoulé · " : ""}
          {timeLeft} s
        </span>
      )}
    </div>
  );
}