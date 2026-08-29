import { useEffect, useMemo, useState } from "react";
import AnalyticsFilters, { type Period } from "../../Components/analytics/AnalyticsFilters";
import StatCard from "../../Components/analytics/StatCard";
import ServeStats from "../../Components/analytics/ServeStats";
import RallyStats from "../../Components/analytics/RallyStats";
import MatchTrends from "../../Components/analytics/MatchTrends";
import TrainingFocus from "../../Components/analytics/TrainingFocus";
import { useData } from "../../context/DataContext";
import { computePointStats, rallyLengthBuckets } from "../../utils/pointStats";
import { fullName } from "../../utils/playerName";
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
  const { players, matches, getPlayer } = useData();
  const [selectedPlayerId, setSelectedPlayerId] = useState(() => players[0]?.id ?? "");
  const [period, setPeriod] = useState<Period>("5");

  // Keeps the filter valid if the selected player is removed, or if this page
  // loads before/after the roster changes.
  useEffect(() => {
    if (players.length > 0 && !players.some((p) => p.id === selectedPlayerId)) {
      setSelectedPlayerId(players[0].id);
    }
  }, [players, selectedPlayerId]);

  const selectedPlayer = getPlayer(selectedPlayerId);

  // Create Match always assigns the roster pick to side A and the opponent to
  // side B (a free-text guest), so a roster player's own recorded points and
  // games only ever show up under playerAId.
  const playerMatches = useMemo(
    () =>
      matches
        .filter((m) => m.playerAId === selectedPlayerId)
        .slice()
        .sort((a, b) => (a.playedAt < b.playedAt ? 1 : -1)),
    [matches, selectedPlayerId],
  );

  const periodMatches = period === "all" ? playerMatches : playerMatches.slice(0, Number(period));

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

  return (
    <div className="analytics-page">
      <header className="analytics-header">
        <div>
          <h1>Analytics</h1>
          <p>Review player performance and identify training areas.</p>
        </div>
      </header>

      {players.length === 0 ? (
        <p className="empty-state">Add a player on the Players page to see analytics.</p>
      ) : (
        <>
          <AnalyticsFilters
            players={players}
            selectedPlayerId={selectedPlayerId}
            onPlayerChange={setSelectedPlayerId}
            period={period}
            onPeriodChange={setPeriod}
          />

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

              <MatchTrends trends={trends} />
            </>
          )}

          <TrainingFocus player={selectedPlayer} />
        </>
      )}
    </div>
  );
};

export default AnalyticsPage;
