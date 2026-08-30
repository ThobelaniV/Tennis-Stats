import type { Side } from "../../types";

type ScoreBoardProps = {
  setNumber: number;
  playerName: string;
  opponentName: string;
  playerSets: number;
  opponentSets: number;
  playerGames: number;
  opponentGames: number;
  playerPoints: number;
  opponentPoints: number;
  server: Side;
};

const tennisScore = (score: number) => {
  const scores = ["0", "15", "30", "40"];

  return scores[score] ?? "AD";
};

// Broadcast-style scoreboard: one row per player with Sets / Games / Points
// columns, and a small arrow marking whoever is serving.
const ScoreBoard = ({
  setNumber,
  playerName,
  opponentName,
  playerSets,
  opponentSets,
  playerGames,
  opponentGames,
  playerPoints,
  opponentPoints,
  server,
}: ScoreBoardProps) => {
  const rows = [
    {
      name: playerName,
      sets: playerSets,
      games: playerGames,
      points: tennisScore(playerPoints),
      serving: server === "A",
    },
    {
      name: opponentName,
      sets: opponentSets,
      games: opponentGames,
      points: tennisScore(opponentPoints),
      serving: server === "B",
    },
  ];

  return (
    <section className="score-board" aria-label={`Scoreboard, set ${setNumber}`}>
      <div className="sb-grid">
        <div className="sb-head">
          <span className="sb-head-set">SET {setNumber}</span>
          <span>Sets</span>
          <span>Games</span>
          <span>Points</span>
        </div>

        {rows.map((row) => (
          <div
            key={row.name}
            className={`sb-row ${row.serving ? "sb-row-serving" : ""}`}
          >
            <span className="sb-name">
              <span className="sb-serve" aria-hidden="true">
                {row.serving && (
                  <svg viewBox="0 0 12 12" width="12" height="12">
                    <path d="M2 1l8 5-8 5z" fill="currentColor" />
                  </svg>
                )}
              </span>

              <span className="sb-name-text">{row.name}</span>

              {row.serving && <span className="sb-serve-label"> (serving)</span>}
            </span>

            <span className="sb-cell sb-cell-sets">{row.sets}</span>
            <span className="sb-cell sb-cell-games">{row.games}</span>
            <span className="sb-cell sb-cell-points">{row.points}</span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ScoreBoard;
