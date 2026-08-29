import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import AnalyticsFilters, { type Period } from "../../Components/analytics/AnalyticsFilters";
import StatCard from "../../Components/analytics/StatCard";
import ServeStats from "../../Components/analytics/ServeStats";
import RallyStats from "../../Components/analytics/RallyStats";
import MatchTrends from "../../Components/analytics/MatchTrends";
import TrainingFocus from "../../Components/analytics/TrainingFocus";
import { useData } from "../../context/DataContext";
import { computePointStats, rallyLengthBuckets } from "../../utils/pointStats";
import { fullName } from "../../utils/playerName";
import { teamAName, teamBName } from "../../utils/matchDisplay";
import type { Match } from "../../types";
import "./AnalyticsPage.css";

// Percentage of games won in a match. Only ever called on matches already
// filtered to playerAId === selectedPlayerId, so "side A" is always the
// player these analytics are for.
function gamesWonPercentage(match: Match): number {
  const totalGames = match.state.sets.reduce((sum, s) => sum + s.a + s.b, 0);
  if (totalGames === 0) return 0;
  const gamesWon = match.state.sets.reduce((sum, s) => sum + s.a, 0);
  return Math.round((gamesWon / totalGames) * 100);
}

const AnalyticsPage = () => {
  // Present when navigated here from a specific match card -- locks the page
  // to that one match's stats instead of the usual player + period picker.
  const { matchId } = useParams<{ matchId?: string }>();
  const { players, matches, getPlayer } = useData();
  const [selectedPlayerId, setSelectedPlayerId] = useState(() => players[0]?.id ?? "");
  const [period, setPeriod] = useState<Period>("5");

  const singleMatch = matchId ? matches.find((m) => m.id === matchId) : undefined;

  // Keeps the filter valid if the selected player is removed, or if this page
  // loads before/after the roster changes. Not relevant in single-match mode.
  useEffect(() => {
    if (!matchId && players.length > 0 && !players.some((p) => p.id === selectedPlayerId)) {
      setSelectedPlayerId(players[0].id);
    }
  }, [matchId, players, selectedPlayerId]);

  // Create Match always assigns the roster pick to side A, so a match's own
  // recorded points and games only ever show up under playerAId.
  const effectivePlayerId = singleMatch ? singleMatch.playerAId : selectedPlayerId;
  const selectedPlayer = getPlayer(effectivePlayerId);

  const playerMatches = useMemo(
    () =>
      matches
        .filter((m) => m.playerAId === effectivePlayerId)
        .slice()
        .sort((a, b) => (a.playedAt < b.playedAt ? 1 : -1)),
    [matches, effectivePlayerId],
  );

  const periodMatches = singleMatch
    ? [singleMatch]
    : period === "all"
      ? playerMatches
      : playerMatches.slice(0, Number(period));

  // Aces/double faults/serve-rally stats are computed from the real point log
  // recorded during live scoring (see LiveMatchPage), not placeholder numbers.
  const allPoints = useMemo(() => periodMatches.flatMap((m) => m.pointLog ?? []), [periodMatches]);
  const pointStats = useMemo(() => computePointStats(allPoints), [allPoints]);
  const rallyBuckets = useMemo(() => rallyLengthBuckets(allPoints), [allPoints]);

  const trends = useMemo(
    () =>
      periodMatches
        .filter((m) => m.status === "completed")
        .slice()
        .sort((a, b) => (a.playedAt > b.playedAt ? 1 : -1))
        .map((m) => ({
          label: new Date(m.playedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
          performance: gamesWonPercentage(m),
        })),
    [periodMatches],
  );

  const summaryStats = [
    {
      title: "First Serve %",
      value: `${pointStats.firstServePercentage}%`,
      description: "Across selected matches",
    },
    {
      title: "Aces",
      value: String(pointStats.aces),
      description: "Total aces",
    },
    {
      title: "Rally Win %",
      value: `${pointStats.rallyWinPercentage}%`,
      description: "Points won in rallies",
    },
    {
      title: "Average Rally",
      value: String(pointStats.averageRallyLength),
      description: "Shots per rally",
    },
  ];

  // Bad/stale link (e.g. a removed match) -- bounce back to the matches list
  // instead of crashing.
  if (matchId && !singleMatch) {
    return <Navigate to="/matches" replace />;
  }

  return (
    <div className="analytics-page">
      <header className="analytics-header">
        {singleMatch ? (
          <div>
            <Link className="btn-ghost" to="/matches">
              ← Back to matches
            </Link>
            <h1>Match analytics</h1>
            <p>
              {teamAName(singleMatch, getPlayer)} vs {teamBName(singleMatch, getPlayer)} ·{" "}
              {new Date(singleMatch.playedAt).toLocaleDateString()}
            </p>
          </div>
        ) : (
          <div>
            <h1>Analytics</h1>
            <p>Review player performance and identify training areas.</p>
          </div>
        )}
      </header>

      {!singleMatch && players.length === 0 ? (
        <p className="empty-state">Add a player on the Players page to see analytics.</p>
      ) : (
        <>
          {!singleMatch && (
            <AnalyticsFilters
              players={players}
              selectedPlayerId={selectedPlayerId}
              onPlayerChange={setSelectedPlayerId}
              period={period}
              onPeriodChange={setPeriod}
            />
          )}

          {periodMatches.length === 0 ? (
            <p className="empty-state">
              No matches recorded yet for {selectedPlayer ? fullName(selectedPlayer) : "this player"}.
            </p>
          ) : (
            <>
              <section className="summary-grid">
                {summaryStats.map((stat) => (
                  <StatCard
                    key={stat.title}
                    title={stat.title}
                    value={stat.value}
                    description={stat.description}
                  />
                ))}
              </section>

              <section className="analytics-grid">
                <ServeStats stats={pointStats} />
                <RallyStats buckets={rallyBuckets} />
              </section>

              {/* A trend line needs more than one match to be meaningful */}
              {!singleMatch && <MatchTrends trends={trends} />}
            </>
          )}

          <TrainingFocus player={selectedPlayer} />
        </>
      )}
    </div>
  );
};

export default AnalyticsPage;
