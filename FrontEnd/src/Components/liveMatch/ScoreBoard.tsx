type ScoreBoardProps = {
  setNumber: number;
  playerGames: number;
  opponentGames: number;
  playerPoints: number;
  opponentPoints: number;
};

const tennisScore = (score: number) => {
  const scores = ["0", "15", "30", "40"];

  return scores[score] ?? "AD";
};

const ScoreBoard = ({
  setNumber,
  playerGames,
  opponentGames,
  playerPoints,
  opponentPoints,
}: ScoreBoardProps) => {
  return (
    <section className="score-board">
      <div>
        <p>SET {setNumber}</p>
        <h2>
          {playerGames} - {opponentGames}
        </h2>
      </div>

      <div>
        <p>CURRENT GAME</p>
        <h2>
          {tennisScore(playerPoints)} - {tennisScore(opponentPoints)}
        </h2>
      </div>
    </section>
  );
};

export default ScoreBoard;