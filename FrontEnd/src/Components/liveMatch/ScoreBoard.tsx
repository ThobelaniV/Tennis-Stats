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

  isTiebreak?: boolean;
};


const tennisScore = (
  myScore: number,
  opponentScore: number
): string => {

  /*
   * Before deuce.
   */
  const scores = [
    "0",
    "15",
    "30",
    "40"
  ];

  if (
    myScore <= 3 &&
    opponentScore <= 3
  ) {
    return scores[myScore] ?? "0";
  }


  /*
   * 40-40 or later with equal points.
   */
  if (myScore === opponentScore) {
    return "40";
  }


  /*
   * Advantage only exists once both players
   * have reached at least 40.
   */
  if (
    myScore >= 3 &&
    opponentScore >= 3
  ) {

    if (myScore > opponentScore) {
      return "AD";
    }

    return "40";
  }


  return scores[myScore] ?? "40";
};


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
  isTiebreak = false,
}: ScoreBoardProps) => {

  const playerPointDisplay =
    isTiebreak
      ? String(playerPoints)
      : tennisScore(
          playerPoints,
          opponentPoints
        );

  const opponentPointDisplay =
    isTiebreak
      ? String(opponentPoints)
      : tennisScore(
          opponentPoints,
          playerPoints
        );


  const rows = [
    {
      name: playerName,
      sets: playerSets,
      games: playerGames,
      points: playerPointDisplay,
      serving: server === "A",
    },
    {
      name: opponentName,
      sets: opponentSets,
      games: opponentGames,
      points: opponentPointDisplay,
      serving: server === "B",
    },
  ];


  return (
    <section
      className="score-board"
      aria-label={`Scoreboard, set ${setNumber}`}
    >
      <div className="sb-grid">

        <div className="sb-head">

          <span className="sb-head-set">
            SET {setNumber}
            {isTiebreak ? " — TIEBREAK" : ""}
          </span>

          <span>
            Sets
          </span>

          <span>
            Games
          </span>

          <span>
            Points
          </span>

        </div>


        {rows.map((row) => (

          <div
            key={row.name}
            className={
              `sb-row ${
                row.serving
                  ? "sb-row-serving"
                  : ""
              }`
            }
          >

            <span className="sb-name">

              <span
                className="sb-serve"
                aria-hidden="true"
              >

                {row.serving && (
                  <img
                    src="/server.png"
                    alt=""
                  />
                )}

              </span>


              <span className="sb-name-text">
                {row.name}
              </span>


              {row.serving && (
                <span className="sb-serve-label">
                  {" "}
                  (serving)
                </span>
              )}

            </span>


            <span className="sb-cell sb-cell-sets">
              {row.sets}
            </span>

            <span className="sb-cell sb-cell-games">
              {row.games}
            </span>

            <span className="sb-cell sb-cell-points">
              {row.points}
            </span>

            {row.serving && (
              <span className="sb-rally-track" aria-hidden="true">
                <svg
                  className="sb-rally-ball"
                  viewBox="0 0 24 24"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M3 7c4.5 1.6 7.2 5 8.4 12.6M21 17c-4.5-1.6-7.2-5-8.4-12.6" />
                </svg>
              </span>
            )}

          </div>

        ))}

      </div>
    </section>
  );
};


export default ScoreBoard;
