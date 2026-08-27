import { useState } from "react";
import ScoreBoard from "../../Components/liveMatch/ScoreBoard";
import QuickStats from "../../Components/liveMatch/QuickStats";
import PointEntry from "../../Components/liveMatch/PointEntry";
import MatchControls from "../../Components/liveMatch/MatchControls";
import "./LiveMatchPage.css";

export type PointData = {
  serveOutcome: string;
  rallyOutcome?: string;
  rallyLength?: number;
};

const LiveMatchPage = () => {
  const [playerPoints, setPlayerPoints] = useState(0);
  const [opponentPoints, setOpponentPoints] = useState(0);

  const [aces, setAces] = useState(0);
  const [doubleFaults, setDoubleFaults] = useState(0);

  const [lastPoint, setLastPoint] = useState<PointData | null>(null);

  const handlePointRecorded = (point: PointData) => {
    setLastPoint(point);

    if (point.serveOutcome === "ACE") {
      setAces((previous) => previous + 1);
      setPlayerPoints((previous) => previous + 1);
      return;
    }

    if (point.serveOutcome === "DOUBLE_FAULT") {
      setDoubleFaults((previous) => previous + 1);
      setOpponentPoints((previous) => previous + 1);
      return;
    }

    if (point.rallyOutcome === "WON") {
      setPlayerPoints((previous) => previous + 1);
    }

    if (point.rallyOutcome === "LOST") {
      setOpponentPoints((previous) => previous + 1);
    }
  };

  const handleUndo = () => {
    // Simple prototype undo.
    // Later we will store point history and reverse the exact point.
    setLastPoint(null);
  };

  const handleEndMatch = () => {
    const confirmed = window.confirm(
      "Are you sure you want to end this match?"
    );

    if (confirmed) {
      alert("Match ended.");
    }
  };

  return (
    <div className="live-match-page">
      <header className="live-match-header">
        <div>
          <h1>MatchPoint</h1>
          <p>John Smith · Hard Court · Practice Match</p>
        </div>

        <div className="live-indicator">
          <span className="live-dot"></span>
          LIVE
        </div>
      </header>

      <ScoreBoard
        setNumber={1}
        playerGames={3}
        opponentGames={2}
        playerPoints={playerPoints}
        opponentPoints={opponentPoints}
      />

      <main className="match-content">
        <QuickStats
          aces={aces}
          doubleFaults={doubleFaults}
          firstServePercentage={67}
          rallyWinPercentage={55}
          averageRallyLength={4.2}
        />

        <PointEntry onPointRecorded={handlePointRecorded} />
      </main>

      <section className="last-point">
        <strong>Last Point:</strong>

        {lastPoint ? (
          <span>
            {lastPoint.serveOutcome}
            {lastPoint.rallyOutcome &&
              ` → Rally ${lastPoint.rallyOutcome.toLowerCase()}`}
            {lastPoint.rallyLength &&
              ` → ${lastPoint.rallyLength} shots`}
          </span>
        ) : (
          <span>No point recorded yet</span>
        )}
      </section>

      <MatchControls
        onUndo={handleUndo}
        onEndMatch={handleEndMatch}
      />
    </div>
  );
};

export default LiveMatchPage;