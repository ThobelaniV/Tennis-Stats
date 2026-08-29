import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import AnalyticsFilters, { type Period } from "../../Components/analytics/AnalyticsFilters";
import StatCard from "../../Components/analytics/StatCard";
import ServeStats from "../../Components/analytics/ServeStats";
import MatchTrends from "../../Components/analytics/MatchTrends";
import PerformanceRadar from "../../Components/analytics/PerformanceRadar";
import FormGuide from "../../Components/analytics/FormGuide";
import MatchMomentum from "../../Components/analytics/MatchMomentum";
import TrainingFocus from "../../Components/analytics/TrainingFocus";
import { EditableNote } from "../../Components/common/EditableNote";
import { NotesIcon } from "../../Components/dashboard/icons";
import { useData } from "../../context/DataContext";
import { computePointStats, momentumSeries } from "../../utils/pointStats";
import { fullName } from "../../utils/playerName";
import { teamAName, teamBName } from "../../utils/matchDisplay";
import { formatMatchScore } from "../../utils/tennisScoring";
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
  const { players, matches, getPlayer, updateMatch } = useData();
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

  // Form Guide's W/L badges, oldest to most recent -- same completed-only
  // filter and ordering as the Match Trends chart.
  const formResults = useMemo(
    () =>
      periodMatches
        .filter((m) => m.status === "completed")
        .slice()
        .sort((a, b) => (a.playedAt > b.playedAt ? 1 : -1))
        .map((m) => ({
          id: m.id,
          won: m.state.winner === "A",
          opponent: teamBName(m, getPlayer),
          score: formatMatchScore(m.state),
          date: new Date(m.playedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        })),
    [periodMatches, getPlayer],
  );

  // Point-by-point running margin for the Match Momentum chart. In single-match
  // mode periodMatches is just [singleMatch], so this is that one match's full
  // point log, in play order -- a momentum line mixing points from different
  // matches wouldn't mean anything, so this is only rendered when singleMatch is set.
  const momentumValues = useMemo(() => momentumSeries(allPoints), [allPoints]);

  // Games-won % across every match in the period combined (not an average of
  // each match's own percentage), same "total wins over total played" approach
  // used for the Dashboard's overall win rate.
  const totalGames = periodMatches.reduce((sum, m) => sum + m.state.sets.reduce((s, set) => s + set.a + set.b, 0), 0);
  const gamesWonTotal = periodMatches.reduce((sum, m) => sum + m.state.sets.reduce((s, set) => s + set.a, 0), 0);
  const gamesWonRate = totalGames > 0 ? Math.round((gamesWonTotal / totalGames) * 100) : 0;

  // Every axis here is already a 0-100 percentage from computePointStats, so
  // they plot on the radar without needing separate normalization -- unlike
  // raw counts (aces, double faults), which don't share a scale with these.
  const radarMetrics = [
    { label: "1st Serve %", value: pointStats.firstServePercentage },
    { label: "1st Serve Won %", value: pointStats.firstServePointsWonPercentage },
    { label: "2nd Serve Won %", value: pointStats.secondServePointsWonPercentage },
    { label: "Rally Win %", value: pointStats.rallyWinPercentage },
    { label: "Games Won %", value: gamesWonRate },
  ];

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

  // A match that hasn't been started yet has no points/games recorded, so
  // there's nothing to chart -- send the coach to start it instead.
  if (singleMatch && singleMatch.status === "upcoming") {
    return <Navigate to={`/match/${singleMatch.id}/live`} replace />;
  }

  return (
    <div className="analytics-page">
      <header className="analytics-header">
        {singleMatch ? (
          <div>
            <Link className="analytics-back-link" to="/matches">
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
                <PerformanceRadar metrics={radarMetrics} />
              </section>

              {/* Form Guide and Match Trends both need more than one match to be
                  meaningful; Match Momentum instead needs a single match's own
                  point-by-point log, so it only makes sense the other way round. */}
              {singleMatch ? (
                <MatchMomentum values={momentumValues} />
              ) : (
                <>
                  <FormGuide results={formResults} />
                  <MatchTrends trends={trends} />
                </>
              )}
            </>
          )}

          <TrainingFocus player={selectedPlayer} />

          {/* Coach's own writeup for this specific match, entered manually after
              it's played -- sits at the very bottom of the match's analytics. */}
          {singleMatch && (
            <EditableNote
              title="Match notes"
              icon={NotesIcon}
              value={singleMatch.coachNotes ?? ""}
              placeholder="No notes yet. Click Edit to add some after the match."
              onSave={(value) => updateMatch(singleMatch.id, { coachNotes: value || undefined })}
            />
          )}
        </>
      )}
    </div>
  );
};

export default AnalyticsPage;
