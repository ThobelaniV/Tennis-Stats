import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import ScoreBoard from "../../Components/liveMatch/ScoreBoard";
import QuickStats from "../../Components/liveMatch/QuickStats";
import PointEntry from "../../Components/liveMatch/PointEntry";
import MatchControls from "../../Components/liveMatch/MatchControls";
import { useData } from "../../context/DataContext";
import { teamAName, teamBName } from "../../utils/matchDisplay";
import { applyGameWin, formatMatchScore, isGameWon } from "../../utils/tennisScoring";
import { computePointStats } from "../../utils/pointStats";
import type { PointData, Side } from "../../types";
import "./LiveMatchPage.css";

// Re-exported so PointEntry (and anything else) can keep importing PointData
// from this page instead of reaching into types.ts directly.
export type { PointData };

// In-game point count (0/15/30/40 -> 0-3, 4+ is advantage/game point). This is
// transient UI state: only completed games get persisted, as an entry in the
// match's state.sets.
interface GamePoints {
  a: number;
  b: number;
}

const zeroGame: GamePoints = { a: 0, b: 0 };

// Who won a recorded point. Ace/double-fault are relative to who served
// (point.server, defaulting to 'A' for points recorded before serve
// alternation existed). Rally Won/Lost stay relative to OUR tracked player
// (A) regardless of who served -- the coach is only tracking A's own rally
// performance, so "Rally Won" always means A won it, even on the opponent's serve.
function pointWinner(point: PointData): Side {
  const server = point.server ?? "A";
  const returner: Side = server === "A" ? "B" : "A";
  if (point.serveOutcome === "ACE") return server;
  if (point.serveOutcome === "DOUBLE_FAULT") return returner;
  return point.rallyOutcome === "WON" ? "A" : "B";
}

// Snapshot of everything Undo needs to restore, taken right before a point is applied.
interface Snapshot {
  gamePoints: GamePoints;
  matchState: ReturnType<typeof applyGameWin>["state"];
  aces: number;
  doubleFaults: number;
  pointLog: PointData[];
  currentServer: Side;
  serverPointsThisTurn: 0 | 1;
  serveAttempt: 1 | 2;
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
  // Seed from the match's saved point log, so leaving and returning to a live
  // match (or reloading the page) doesn't lose serve/rally history -- same
  // reasoning as seeding aces/doubleFaults from match.stats above.
  const [pointLog, setPointLog] = useState<PointData[]>(() => match?.pointLog ?? []);
  const [history, setHistory] = useState<Snapshot[]>([]);
  // Serve alternates every 2 points: currentServer serves the point currently
  // being recorded, serverPointsThisTurn is how many of their 2 points have
  // already been decided (0 = about to serve their 1st, 1 = about to serve
  // their 2nd and last before it switches).
  const [currentServer, setCurrentServer] = useState<Side>(() => match?.currentServer ?? "A");
  const [serverPointsThisTurn, setServerPointsThisTurn] = useState<0 | 1>(() => match?.serverPointsThisTurn ?? 0);
  // Which attempt (First/Second Serve) the current point starts on. Toggles
  // every time a point is fully decided -- independent of the server
  // rotation above, since a mid-point fault-retry can also bump it.
  const [serveAttempt, setServeAttempt] = useState<1 | 2>(() => match?.serveAttempt ?? 1);

  // Derive first-serve %, rally win %, and average rally length from the points
  // actually recorded, instead of showing fixed placeholder numbers.
  const derivedStats = useMemo(() => computePointStats(pointLog), [pointLog]);

  // No such match (bad link, or it was somehow removed) -- bounce back to the list.
  if (!match) {
    return <Navigate to="/matches" replace />;
  }

  // Includes each side's doubles partner (e.g. "Elena Marsh / Carlos Alcaraz")
  // when the match is Doubles, so the header/winner line names everyone who played.
  const playerAName = teamAName(match, getPlayer);
  const opponentName = teamBName(match, getPlayer);
  const isUpcoming = match.status === "upcoming";
  const isComplete = match.status === "completed";
  const currentSet = match.state.sets[match.state.sets.length - 1] ?? { a: 0, b: 0 };
  const servingName = currentServer === "A" ? playerAName : opponentName;

  const handlePointRecorded = (point: PointData) => {
    if (isComplete) return;

    setHistory((h) => [
      ...h,
      {
        gamePoints,
        matchState: match.state,
        aces,
        doubleFaults,
        pointLog,
        currentServer,
        serverPointsThisTurn,
        serveAttempt,
      },
    ]);
    setLastPoint(point);

    // Computed synchronously (not via setState's functional form) so the same
    // up-to-date values can be written into the match record below, in the
    // same call -- setAces(n => n + 1) wouldn't be visible until next render.
    // Only counted when this player (A) was actually the one serving -- the
    // opponent's own aces/double faults aren't "my player's" stats.
    const servedByMe = (point.server ?? "A") === "A";
    const newAces = servedByMe && point.serveOutcome === "ACE" ? aces + 1 : aces;
    const newDoubleFaults = servedByMe && point.serveOutcome === "DOUBLE_FAULT" ? doubleFaults + 1 : doubleFaults;
    const newPointLog = [...pointLog, point];
    setAces(newAces);
    setDoubleFaults(newDoubleFaults);
    setPointLog(newPointLog);
    const stats = { aces: newAces, doubleFaults: newDoubleFaults };

    // Serve rotation: this server has now had one more of their 2 points
    // decided. After their 2nd, it switches to the other side.
    const newServerPointsThisTurn: 0 | 1 = serverPointsThisTurn === 0 ? 1 : 0;
    const newCurrentServer: Side = serverPointsThisTurn === 0 ? currentServer : currentServer === "A" ? "B" : "A";
    setServerPointsThisTurn(newServerPointsThisTurn);
    setCurrentServer(newCurrentServer);

    // Every fully-decided point flips which attempt the NEXT point starts
    // on: decided from the first attempt (no fault) -> next starts on
    // Second Serve; decided from the second (a fault-retry, or already
    // carried over from the previous point) -> next resets to First Serve.
    const newServeAttempt: 1 | 2 = serveAttempt === 1 ? 2 : 1;
    setServeAttempt(newServeAttempt);

    const serverPatch = {
      currentServer: newCurrentServer,
      serverPointsThisTurn: newServerPointsThisTurn,
      serveAttempt: newServeAttempt,
    };

    const winner = pointWinner(point);
    const updated: GamePoints =
      winner === "A" ? { a: gamePoints.a + 1, b: gamePoints.b } : { a: gamePoints.a, b: gamePoints.b + 1 };

    const gameWinner = isGameWon(updated.a, updated.b);
    if (!gameWinner) {
      setGamePoints(updated);
      updateMatch(match.id, { stats, pointLog: newPointLog });
      return;
    }

    setGamePoints(zeroGame);
    const { state, matchWinner } = applyGameWin(match.state, gameWinner, match.bestOf ?? 3);
    updateMatch(match.id, {
      state,
      stats,
      pointLog: newPointLog,
      ...(matchWinner ? { status: "completed", completedAt: new Date().toISOString() } : {}),
    });
  };

  // A fault on the first attempt -- doesn't end the point (an "extra chance"
  // at the second serve), so it's not undo-tracked like a fully recorded point.
  const handleFault = () => {
    if (isComplete) return;
    setServeAttempt(2);
    updateMatch(match.id, { serveAttempt: 2 });
  };

  const handleUndo = () => {
    const last = history[history.length - 1];
    if (!last) return;

    setHistory((h) => h.slice(0, -1));
    setGamePoints(last.gamePoints);
    setAces(last.aces);
    setDoubleFaults(last.doubleFaults);
    setPointLog(last.pointLog);
    setCurrentServer(last.currentServer);
    setServerPointsThisTurn(last.serverPointsThisTurn);
    setServeAttempt(last.serveAttempt);
    setLastPoint(last.pointLog[last.pointLog.length - 1] ?? null);
    // Always pass a full MatchState (not a partial patch) so a reverted `winner`
    // is actually cleared rather than left over from a shallow merge.
    updateMatch(match.id, {
      state: last.matchState,
      status: "in_progress",
      completedAt: undefined,
      stats: { aces: last.aces, doubleFaults: last.doubleFaults },
      pointLog: last.pointLog,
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
      pointLog,
    });
  };

  if (isUpcoming) {
    return (
      <div className="live-match-page">
        <header className="live-match-header">
          <div>
            <h1>{playerAName} vs {opponentName}</h1>
            <p>Upcoming match</p>
          </div>
        </header>
        <section className="score-board">
          <div>
            <p>SCHEDULED</p>
            <h2>{new Date(match.playedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</h2>
          </div>
          <div>
            <p>FORMAT</p>
            <h2>{match.format ?? 'Singles'}</h2>
          </div>
        </section>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={() => updateMatch(match.id, { status: 'in_progress' })}>
            Start match
          </button>
          <Link className="btn-ghost" to="/matches">
            Back to matches
          </Link>
        </div>
      </div>
    );
  }

  if (isComplete) {
    const winnerName = match.state.winner === "A" ? playerAName : opponentName;
    const finalAnalytics = match.analytics ?? computePointStats(pointLog);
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

        <section className="quick-stats" style={{ marginTop: '24px' }}>
          <h3>Match analytics</h3>
          <div className="stat-row"><span>Points played</span><strong>{finalAnalytics.totalPoints}</strong></div>
          <div className="stat-row"><span>First serve %</span><strong>{finalAnalytics.firstServePercentage}%</strong></div>
          <div className="stat-row"><span>First serve points won</span><strong>{finalAnalytics.firstServePointsWonPercentage}%</strong></div>
          <div className="stat-row"><span>Second serve points won</span><strong>{finalAnalytics.secondServePointsWonPercentage}%</strong></div>
          <div className="stat-row"><span>Aces</span><strong>{finalAnalytics.aces}</strong></div>
          <div className="stat-row"><span>Double faults</span><strong>{finalAnalytics.doubleFaults}</strong></div>
          <div className="stat-row"><span>Rally win %</span><strong>{finalAnalytics.rallyWinPercentage}%</strong></div>
          <div className="stat-row"><span>Average rally length</span><strong>{finalAnalytics.averageRallyLength}</strong></div>
        </section>

        <Link className="btn-primary" to="/matches" style={{ marginTop: '24px', display: 'inline-flex' }}>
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
            {match.surface} Court · {match.format ?? "Singles"} · Best of {match.bestOf ?? 3}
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

      <div className="serving-banner">
        <span className="serve-icon" aria-hidden="true">🎾</span>
        <span>Now serving: {servingName}</span>
        <span className="serve-turn">Point {serverPointsThisTurn + 1} of 2 this turn</span>
      </div>

      <main className="match-content">
        <QuickStats
          aces={aces}
          doubleFaults={doubleFaults}
          firstServePercentage={derivedStats.firstServePercentage}
          rallyWinPercentage={derivedStats.rallyWinPercentage}
          averageRallyLength={derivedStats.averageRallyLength}
        />

        {/* key remounts PointEntry after every recorded point (or Undo), so its
            local armed/rallyOutcome state always resets for the new point --
            serveAttempt itself is owned here since it carries over between points. */}
        <PointEntry
          key={pointLog.length}
          currentServer={currentServer}
          serveAttempt={serveAttempt}
          onFault={handleFault}
          onPointRecorded={handlePointRecorded}
        />
      </main>

      <section className="last-point">
        <strong>Last Point:</strong>

        {lastPoint ? (
          <span>
            {(lastPoint.server ?? "A") === "A" ? playerAName : opponentName} served ·{" "}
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
