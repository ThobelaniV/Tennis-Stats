import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import ScoreBoard from "../../Components/liveMatch/ScoreBoard";
import QuickStats from "../../Components/liveMatch/QuickStats";
import PointEntry from "../../Components/liveMatch/PointEntry";
import MatchControls from "../../Components/liveMatch/MatchControls";
import { useData } from "../../context/DataContext";
import { fullName } from "../../utils/playerName";
import { playerBName } from "../../utils/matchDisplay";
import { applyGameWin, formatMatchScore, isGameWon } from "../../utils/tennisScoring";
import type { Side } from "../../types";
import "./LiveMatchPage.css";

export type PointData = {
  serveOutcome: string;
  rallyOutcome?: string;
  rallyLength?: number;
};

// In-game point count (0/15/30/40 -> 0-3, 4+ is advantage/game point). This is
// transient UI state: only completed games get persisted, as an entry in the
// match's state.sets.
interface GamePoints {
  a: number;
  b: number;
}

const zeroGame: GamePoints = { a: 0, b: 0 };

// A point is always recorded from player A's (the tracked roster player's)
// perspective: their own ace/rally win scores them the point, their own
// double fault/rally loss scores the opponent.
function pointWinner(point: PointData): Side {
  if (point.serveOutcome === "ACE") return "A";
  if (point.serveOutcome === "DOUBLE_FAULT") return "B";
  return point.rallyOutcome === "WON" ? "A" : "B";
}

// Snapshot of everything Undo needs to restore, taken right before a point is applied.
interface Snapshot {
  gamePoints: GamePoints;
  matchState: ReturnType<typeof applyGameWin>["state"];
  aces: number;
  doubleFaults: number;
  pointLog: PointData[];
}

const LiveMatchPage = () => {
  const { matchId } = useParams<{ matchId: string }>();
  const { getMatch, getPlayer, updateMatch } = useData();
  const match = matchId ? getMatch(matchId) : undefined;

  const [gamePoints, setGamePoints] = useState<GamePoints>(zeroGame);
  // Seed from the match's saved stats, so leaving and returning to a live match
  // (or reloading the page) doesn't reset the aces/double-fault tally to zero.
  const [aces, setAces] = useState(() => match?.stats?.aces ?? 0);
  const [doubleFaults, setDoubleFaults] = useState(() => match?.stats?.doubleFaults ?? 0);
  const [lastPoint, setLastPoint] = useState<PointData | null>(null);
  const [pointLog, setPointLog] = useState<PointData[]>([]);
  const [history, setHistory] = useState<Snapshot[]>([]);

  // Derive first-serve %, rally win %, and average rally length from the points
  // actually recorded this session, instead of showing fixed placeholder numbers.
  const derivedStats = useMemo(() => {
    const rallyPoints = pointLog.filter((p) => p.rallyOutcome);
    const firstServeIn = pointLog.filter((p) => p.serveOutcome === "ACE" || p.serveOutcome === "FIRST_SERVE");
    const rallyLengths = pointLog.map((p) => p.rallyLength).filter((n): n is number => typeof n === "number");

    return {
      firstServePercentage: pointLog.length ? Math.round((firstServeIn.length / pointLog.length) * 100) : 0,
      rallyWinPercentage: rallyPoints.length
        ? Math.round((rallyPoints.filter((p) => p.rallyOutcome === "WON").length / rallyPoints.length) * 100)
        : 0,
      averageRallyLength: rallyLengths.length
        ? Math.round((rallyLengths.reduce((sum, n) => sum + n, 0) / rallyLengths.length) * 10) / 10
        : 0,
    };
  }, [pointLog]);

  // No such match (bad link, or it was somehow removed) -- bounce back to the list.
  if (!match) {
    return <Navigate to="/matches" replace />;
  }

  const playerAName = fullName(getPlayer(match.playerAId));
  const opponentName = playerBName(match, getPlayer);
  const isComplete = match.status === "completed";
  const currentSet = match.state.sets[match.state.sets.length - 1] ?? { a: 0, b: 0 };

  const handlePointRecorded = (point: PointData) => {
    if (isComplete) return;

    setHistory((h) => [...h, { gamePoints, matchState: match.state, aces, doubleFaults, pointLog }]);
    setLastPoint(point);
    setPointLog((log) => [...log, point]);

    // Computed synchronously (not via setState's functional form) so the same
    // up-to-date numbers can be written into the match record below, in the
    // same call -- setAces(n => n + 1) wouldn't be visible until next render.
    const newAces = point.serveOutcome === "ACE" ? aces + 1 : aces;
    const newDoubleFaults = point.serveOutcome === "DOUBLE_FAULT" ? doubleFaults + 1 : doubleFaults;
    setAces(newAces);
    setDoubleFaults(newDoubleFaults);
    const stats = { aces: newAces, doubleFaults: newDoubleFaults };

    const winner = pointWinner(point);
    const updated: GamePoints =
      winner === "A" ? { a: gamePoints.a + 1, b: gamePoints.b } : { a: gamePoints.a, b: gamePoints.b + 1 };

    const gameWinner = isGameWon(updated.a, updated.b);
    if (!gameWinner) {
      setGamePoints(updated);
      updateMatch(match.id, { stats });
      return;
    }

    setGamePoints(zeroGame);
    const { state, matchWinner } = applyGameWin(match.state, gameWinner, match.bestOf ?? 3);
    updateMatch(match.id, {
      state,
      stats,
      ...(matchWinner ? { status: "completed", completedAt: new Date().toISOString() } : {}),
    });
  };

  const handleUndo = () => {
    const last = history[history.length - 1];
    if (!last) return;

    setHistory((h) => h.slice(0, -1));
    setGamePoints(last.gamePoints);
    setAces(last.aces);
    setDoubleFaults(last.doubleFaults);
    setPointLog(last.pointLog);
    setLastPoint(last.pointLog[last.pointLog.length - 1] ?? null);
    // Always pass a full MatchState (not a partial patch) so a reverted `winner`
    // is actually cleared rather than left over from a shallow merge.
    updateMatch(match.id, {
      state: last.matchState,
      status: "in_progress",
      completedAt: undefined,
      stats: { aces: last.aces, doubleFaults: last.doubleFaults },
    });
  };

  const handleEndMatch = () => {
    const confirmed = window.confirm("Are you sure you want to end this match?");
    if (!confirmed) return;

    const setsWon = { A: 0, B: 0 };
    for (const s of match.state.sets) {
      if (s.a > s.b) setsWon.A += 1;
      else if (s.b > s.a) setsWon.B += 1;
    }

    if (setsWon.A === setsWon.B) {
      alert("Sets are tied -- keep playing until one side is ahead before ending the match.");
      return;
    }

    updateMatch(match.id, {
      status: "completed",
      completedAt: new Date().toISOString(),
      state: { ...match.state, winner: setsWon.A > setsWon.B ? "A" : "B" },
      stats: { aces, doubleFaults },
    });
  };

  if (isComplete) {
    const winnerName = match.state.winner === "A" ? playerAName : opponentName;
    return (
      <div className="live-match-page">
        <header className="live-match-header">
          <div>
            <h1>{playerAName} vs {opponentName}</h1>
            <p>Match complete</p>
          </div>
        </header>
        <section className="score-board">
          <div>
            <p>FINAL SCORE</p>
            <h2>{formatMatchScore(match.state)}</h2>
          </div>
          <div>
            <p>WINNER</p>
            <h2>{winnerName}</h2>
          </div>
        </section>
        <Link className="btn-primary" to="/matches">
          Back to matches
        </Link>
      </div>
    );
  }

  return (
    <div className="live-match-page">
      <header className="live-match-header">
        <div>
          <h1>{playerAName} vs {opponentName}</h1>
          <p>
            {match.surface} Court · {match.tournamentName || "Practice Match"}
          </p>
        </div>

        <div className="live-indicator">
          <span className="live-dot"></span>
          LIVE
        </div>
      </header>

      <ScoreBoard
        setNumber={Math.max(1, match.state.sets.length)}
        playerGames={currentSet.a}
        opponentGames={currentSet.b}
        playerPoints={gamePoints.a}
        opponentPoints={gamePoints.b}
      />

      <main className="match-content">
        <QuickStats
          aces={aces}
          doubleFaults={doubleFaults}
          firstServePercentage={derivedStats.firstServePercentage}
          rallyWinPercentage={derivedStats.rallyWinPercentage}
          averageRallyLength={derivedStats.averageRallyLength}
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
