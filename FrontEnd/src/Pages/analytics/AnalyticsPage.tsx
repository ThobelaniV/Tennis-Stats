import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";

import AnalyticsFilters, {
  type Period,
} from "../../Components/analytics/AnalyticsFilters";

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

import {
  computePointStats,
  momentumSeries,
} from "../../utils/pointStats";

import { fullName } from "../../utils/playerName";

import {
  teamAName,
  teamBName,
} from "../../utils/matchDisplay";

import { formatMatchScore } from "../../utils/tennisScoring";

import {
  getMatchAnalytics,
  type MatchAnalytics,
} from "../../services/analyticsService";

import {
  getMatchPoints,
  computeServePointsWon,
  type ServePointsWon,
} from "../../services/pointService";

import {
  getMatchNotes,
  createNote,
  updateNote,
  type CoachNote,
} from "../../services/noteService";

import type { Match } from "../../types";

import "./AnalyticsPage.css";


function gamesWonPercentage(match: Match): number {
  const totalGames = match.state.sets.reduce(
    (sum, set) => sum + set.a + set.b,
    0
  );

  if (totalGames === 0) {
    return 0;
  }

  const gamesWon = match.state.sets.reduce(
    (sum, set) => sum + set.a,
    0
  );

  return Math.round(
    (gamesWon / totalGames) * 100
  );
}


const AnalyticsPage = () => {
  const { matchId } =
    useParams<{ matchId?: string }>();

  const {
    players,
    matches,
    getPlayer,
  } = useData();


  const [
    selectedPlayerId,
    setSelectedPlayerId,
  ] = useState(
    () => players[0]?.id ?? ""
  );


  const [period, setPeriod] =
    useState<Period>("5");


  const [
    backendAnalytics,
    setBackendAnalytics,
  ] = useState<MatchAnalytics | null>(null);


  /*
   * Serve-points-won, derived from the raw point rows because the backend's
   * /analytics response leaves those two figures out.
   */
  const [
    servePointsWon,
    setServePointsWon,
  ] = useState<ServePointsWon | null>(null);


  const [
    analyticsLoading,
    setAnalyticsLoading,
  ] = useState(false);


  const [
    analyticsError,
    setAnalyticsError,
  ] = useState("");


  /*
   * Coach note stored in AWS.
   */
  const [
    matchNote,
    setMatchNote,
  ] = useState<CoachNote | null>(null);


  const [
    noteLoading,
    setNoteLoading,
  ] = useState(false);


  const [
    noteError,
    setNoteError,
  ] = useState("");


  const singleMatch =
    matchId
      ? matches.find(
          (match) =>
            String(match.id) ===
            String(matchId)
        )
      : undefined;


  /*
   * Load analytics from backend.
   */
  useEffect(() => {
    if (!matchId) {
      setBackendAnalytics(null);
      setServePointsWon(null);
      return;
    }

    const loadAnalytics = async () => {
      try {
        setAnalyticsLoading(true);
        setAnalyticsError("");

        const [analytics, points] =
          await Promise.all([
            getMatchAnalytics(
              Number(matchId)
            ),
            getMatchPoints(
              Number(matchId)
            ),
          ]);

        setBackendAnalytics(analytics);
        setServePointsWon(
          computeServePointsWon(points)
        );

      } catch (error) {
        console.error(
          "Failed to load analytics:",
          error
        );

        setAnalyticsError(
          "Could not load analytics from the database."
        );

      } finally {
        setAnalyticsLoading(false);
      }
    };

    loadAnalytics();

  }, [matchId]);


  /*
   * Load coach note from AWS.
   */
  useEffect(() => {
    if (!matchId) {
      setMatchNote(null);
      return;
    }

    const loadNote = async () => {
      try {
        setNoteLoading(true);
        setNoteError("");

        const notes =
          await getMatchNotes(
            Number(matchId)
          );

        /*
         * MatchPoint currently displays one
         * main note per match.
         */
        if (notes.length > 0) {
          setMatchNote(notes[0]);
        } else {
          setMatchNote(null);
        }

      } catch (error) {
        console.error(
          "Failed to load match note:",
          error
        );

        setNoteError(
          "Could not load match note."
        );

      } finally {
        setNoteLoading(false);
      }
    };

    loadNote();

  }, [matchId]);


  /*
   * Keep player selection valid.
   */
  useEffect(() => {
    if (
      !matchId &&
      players.length > 0 &&
      !players.some(
        (player) =>
          player.id === selectedPlayerId
      )
    ) {
      setSelectedPlayerId(
        players[0].id
      );
    }

  }, [
    matchId,
    players,
    selectedPlayerId,
  ]);


  const effectivePlayerId =
    singleMatch
      ? singleMatch.playerAId
      : selectedPlayerId;


  const selectedPlayer =
    getPlayer(effectivePlayerId);


  const playerMatches =
    useMemo(
      () =>
        matches
          .filter(
            (match) =>
              match.playerAId ===
              effectivePlayerId
          )
          .slice()
          .sort(
            (a, b) =>
              a.playedAt < b.playedAt
                ? 1
                : -1
          ),

      [
        matches,
        effectivePlayerId,
      ]
    );


  const periodMatches =
    singleMatch
      ? [singleMatch]
      : period === "all"
        ? playerMatches
        : playerMatches.slice(
            0,
            Number(period)
          );


  const allPoints =
    useMemo(
      () =>
        periodMatches.flatMap(
          (match) =>
            match.pointLog ?? []
        ),
      [periodMatches]
    );


  const localPointStats =
    useMemo(
      () =>
        computePointStats(allPoints),
      [allPoints]
    );


  /*
   * For single-match analytics, prefer
   * statistics calculated by the backend.
   */
  const pointStats =
    singleMatch &&
    backendAnalytics
      ? {
          ...localPointStats,

          totalPoints:
            backendAnalytics.total_points,

          firstServePercentage:
            backendAnalytics
              .first_serve_percentage,

          firstServePointsWonPercentage:
            servePointsWon
              ? servePointsWon.firstPercentage
              : localPointStats
                  .firstServePointsWonPercentage,

          secondServePointsWonPercentage:
            servePointsWon
              ? servePointsWon.secondPercentage
              : localPointStats
                  .secondServePointsWonPercentage,

          aces:
            backendAnalytics.aces,

          doubleFaults:
            backendAnalytics
              .double_faults,

          rallyWinPercentage:
            backendAnalytics
              .rally_win_percentage,

          averageRallyLength:
            backendAnalytics
              .average_rally_length,
        }
      : localPointStats;


  const trends =
    useMemo(
      () =>
        periodMatches
          .filter(
            (match) =>
              match.status ===
              "completed"
          )
          .slice()
          .sort(
            (a, b) =>
              a.playedAt > b.playedAt
                ? 1
                : -1
          )
          .map(
            (match) => ({
              label:
                new Date(
                  match.playedAt
                ).toLocaleDateString(
                  undefined,
                  {
                    month: "short",
                    day: "numeric",
                  }
                ),

              performance:
                gamesWonPercentage(
                  match
                ),
            })
          ),

      [periodMatches]
    );


  const formResults =
    useMemo(
      () =>
        periodMatches
          .filter(
            (match) =>
              match.status ===
              "completed"
          )
          .slice()
          .sort(
            (a, b) =>
              a.playedAt > b.playedAt
                ? 1
                : -1
          )
          .map(
            (match) => ({
              id: match.id,

              won:
                match.state.winner === "A",

              opponent:
                teamBName(
                  match,
                  getPlayer
                ),

              score:
                formatMatchScore(
                  match.state
                ),

              date:
                new Date(
                  match.playedAt
                ).toLocaleDateString(
                  undefined,
                  {
                    month: "short",
                    day: "numeric",
                  }
                ),
            })
          ),

      [
        periodMatches,
        getPlayer,
      ]
    );


  const momentumValues =
    useMemo(
      () =>
        momentumSeries(allPoints),
      [allPoints]
    );


  const totalGames =
    periodMatches.reduce(
      (sum, match) =>
        sum +
        match.state.sets.reduce(
          (setSum, set) =>
            setSum +
            set.a +
            set.b,
          0
        ),
      0
    );


  const gamesWonTotal =
    periodMatches.reduce(
      (sum, match) =>
        sum +
        match.state.sets.reduce(
          (setSum, set) =>
            setSum + set.a,
          0
        ),
      0
    );


  const gamesWonRate =
    totalGames > 0
      ? Math.round(
          (
            gamesWonTotal /
            totalGames
          ) * 100
        )
      : 0;


  const radarMetrics = [
    {
      label: "1st Serve %",
      value:
        pointStats.firstServePercentage,
    },
    {
      label: "1st Serve Won %",
      value:
        pointStats
          .firstServePointsWonPercentage,
    },
    {
      label: "2nd Serve Won %",
      value:
        pointStats
          .secondServePointsWonPercentage,
    },
    {
      label: "Rally Win %",
      value:
        pointStats.rallyWinPercentage,
    },
    {
      label: "Games Won %",
      value: gamesWonRate,
    },
  ];


  const summaryStats = [
    {
      title: "First Serve %",
      value:
        `${pointStats.firstServePercentage}%`,
      description:
        "Across selected matches",
    },
    {
      title: "Aces",
      value:
        String(pointStats.aces),
      description:
        "Total aces",
    },
    {
      title: "Rally Win %",
      value:
        `${pointStats.rallyWinPercentage}%`,
      description:
        "Points won in rallies",
    },
    {
      title: "Average Rally",
      value:
        String(
          pointStats.averageRallyLength
        ),
      description:
        "Shots per rally",
    },
  ];


  /*
   * Save match note to AWS.
   *
   * If the note already exists:
   * PUT /notes/{id}
   *
   * Otherwise:
   * POST /notes
   */
  const handleSaveNote =
    async (value: string) => {

      if (!singleMatch) {
        return;
      }

      const cleanedValue =
        value.trim();

      if (!cleanedValue) {
        return;
      }

      try {
        setNoteError("");

        if (matchNote) {
          const updated =
            await updateNote(
              matchNote.id,
              {
                note: cleanedValue,
              }
            );

          setMatchNote(updated);

        } else {
          const created =
            await createNote({
              player_id:
                Number(
                  singleMatch.playerAId
                ),

              match_id:
                Number(
                  singleMatch.id
                ),

              note:
                cleanedValue,

              category:
                "MATCH",
            });

          setMatchNote(created);
        }

      } catch (error) {
        console.error(
          "Failed to save match note:",
          error
        );

        setNoteError(
          "Could not save match note."
        );
      }
    };


  if (
    matchId &&
    !singleMatch
  ) {
    return (
      <Navigate
        to="/matches"
        replace
      />
    );
  }


  if (
    singleMatch &&
    singleMatch.status ===
      "upcoming"
  ) {
    return (
      <Navigate
        to={
          `/match/${singleMatch.id}/live`
        }
        replace
      />
    );
  }


  return (
    <div className="analytics-page">

      <header className="analytics-header">

        {singleMatch ? (
          <div>

            <Link
              className="analytics-back-link"
              to="/matches"
            >
              ← Back to matches
            </Link>

            <h1>
              Match analytics
            </h1>

            <p>
              {
                teamAName(
                  singleMatch,
                  getPlayer
                )
              }

              {" vs "}

              {
                teamBName(
                  singleMatch,
                  getPlayer
                )
              }

              {" · "}

              {
                new Date(
                  singleMatch.playedAt
                ).toLocaleDateString()
              }
            </p>

          </div>
        ) : (
          <div>

            <h1>
              Analytics
            </h1>

            <p>
              Review player performance and identify training areas.
            </p>

          </div>
        )}

      </header>


      {analyticsLoading &&
        singleMatch && (
          <p className="empty-state">
            Loading analytics...
          </p>
        )}


      {analyticsError &&
        singleMatch && (
          <p className="empty-state">
            {analyticsError}
          </p>
        )}


      {!singleMatch &&
      players.length === 0 ? (

        <p className="empty-state">
          Add a player on the Players page to see analytics.
        </p>

      ) : (

        <>

          {!singleMatch && (
            <AnalyticsFilters
              players={players}

              selectedPlayerId={
                selectedPlayerId
              }

              onPlayerChange={
                setSelectedPlayerId
              }

              period={period}

              onPeriodChange={
                setPeriod
              }
            />
          )}


          {periodMatches.length === 0 ? (

            <p className="empty-state">

              No matches recorded yet for{" "}

              {selectedPlayer
                ? fullName(
                    selectedPlayer
                  )
                : "this player"}.

            </p>

          ) : (

            <>

              <section className="summary-grid">

                {summaryStats.map(
                  (stat) => (

                    <StatCard
                      key={stat.title}
                      title={stat.title}
                      value={stat.value}
                      description={
                        stat.description
                      }
                    />

                  )
                )}

              </section>


              <section className="analytics-grid">

                <ServeStats
                  stats={pointStats}
                />

                <PerformanceRadar
                  metrics={
                    radarMetrics
                  }
                />

              </section>


              {singleMatch ? (

                <MatchMomentum
                  values={
                    momentumValues
                  }
                />

              ) : (

                <>

                  <FormGuide
                    results={
                      formResults
                    }
                  />

                  <MatchTrends
                    trends={
                      trends
                    }
                  />

                </>

              )}

            </>

          )}


          <TrainingFocus
            player={
              selectedPlayer
            }
          />


          {singleMatch && (

            <>

              {noteLoading && (
                <p className="empty-state">
                  Loading match note...
                </p>
              )}


              {noteError && (
                <p className="empty-state">
                  {noteError}
                </p>
              )}


              {!noteLoading && (
                <EditableNote
                  title="Match notes"

                  icon={
                    NotesIcon
                  }

                  value={
                    matchNote?.note ??
                    ""
                  }

                  placeholder="No notes yet. Click Edit to add some after the match."

                  onSave={
                    handleSaveNote
                  }
                />
              )}

            </>

          )}

        </>

      )}

    </div>
  );
};


export default AnalyticsPage;