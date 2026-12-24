import type { GameScores } from "../../types/game";

type GameScoreProps = {
  scores: GameScores;
};

export function GameScore({ scores }: GameScoreProps) {
  return (
    <div className="score-grid">
      <div className="score-card score-card-blue">
        <div className="score-label">JOUEUR BLEU</div>
        <div className="score-value">{scores.blue}</div>
      </div>
      <div className="score-card score-card-red">
        <div className="score-label">JOUEUR ROUGE</div>
        <div className="score-value">{scores.red}</div>
      </div>
    </div>
  );
}