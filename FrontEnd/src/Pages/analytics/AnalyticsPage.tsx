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

import type { Match } from "../../types";

import "./AnalyticsPage.css";


function gamesWonPercentage(
  match: Match
): number {

  const totalGames =
    match.state.sets.reduce(
      (sum, set) =>
        sum + set.a + set.b,
      0
    );

  if (totalGames === 0) {
    return 0;
  }

  const gamesWon =
    match.state.sets.reduce(
      (sum, set) =>
        sum + set.a,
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
    updateMatch,
  } = useData();


  const [
    selectedPlayerId,
    setSelectedPlayerId,
  ] = useState(
    () => players[0]?.id ?? ""
  );


  const [period, setPeriod] =
    useState<Period>("5");


  /*
   * Analytics returned directly
   * from FastAPI / AWS RDS.
   */
  const [
    backendAnalytics,
    setBackendAnalytics,
  ] =
    useState<MatchAnalytics | null>(
      null
    );


  const [
    analyticsLoading,
    setAnalyticsLoading,
  ] =
    useState(false);


  const [
    analyticsError,
    setAnalyticsError,
  ] =
    useState("");


  const singleMatch =
    matchId
      ? matches.find(
          (match) =>
            String(match.id) ===
            String(matchId)
        )
      : undefined;


  /*
   * Fetch analytics from the backend
   * whenever this page represents one
   * specific match.
   */
  useEffect(() => {

    if (!matchId) {
      setBackendAnalytics(null);
      return;
    }


    const loadAnalytics =
      async () => {

        try {

          setAnalyticsLoading(true);
          setAnalyticsError("");


          const analytics =
            await getMatchAnalytics(
              Number(matchId)
            );


          setBackendAnalytics(
            analytics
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
   * Keep player filter valid.
   */
  useEffect(() => {

    if (
      !matchId &&
      players.length > 0 &&
      !players.some(
        (player) =>
          player.id ===
          selectedPlayerId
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
    getPlayer(
      effectivePlayerId
    );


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
              a.playedAt <
              b.playedAt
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


  /*
   * Keep existing frontend point calculations.
   *
   * These are still needed by components such
   * as momentum and the multi-match analytics.
   */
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
        computePointStats(
          allPoints
        ),

      [allPoints]
    );


  /*
   * For a single match, use the database
   * analytics when available.
   *
   * Otherwise fall back to the existing
   * frontend calculations.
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
            backendAnalytics
              .first_serve_points_won_percentage,

          secondServePointsWonPercentage:
            backendAnalytics
              .second_serve_points_won_percentage,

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
              a.playedAt >
              b.playedAt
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
              a.playedAt >
              b.playedAt
                ? 1
                : -1
          )

          .map(
            (match) => ({
              id:
                match.id,

              won:
                match.state.winner ===
                "A",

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
        momentumSeries(
          allPoints
        ),

      [allPoints]
    );


  const totalGames =
    periodMatches.reduce(
      (sum, match) =>
        sum +
        match.state.sets.reduce(
          (
            setSum,
            set
          ) =>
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
          (
            setSum,
            set
          ) =>
            setSum +
            set.a,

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
        pointStats
          .firstServePercentage,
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
        pointStats
          .rallyWinPercentage,
    },

    {
      label: "Games Won %",
      value:
        gamesWonRate,
    },

  ];


  const summaryStats = [

    {
      title:
        "First Serve %",

      value:
        `${pointStats.firstServePercentage}%`,

      description:
        "Across selected matches",
    },

    {
      title:
        "Aces",

      value:
        String(
          pointStats.aces
        ),

      description:
        "Total aces",
    },

    {
      title:
        "Rally Win %",

      value:
        `${pointStats.rallyWinPercentage}%`,

      description:
        "Points won in rallies",
    },

    {
      title:
        "Average Rally",

      value:
        String(
          pointStats
            .averageRallyLength
        ),

      description:
        "Shots per rally",
    },

  ];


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

        {
          singleMatch
            ? (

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

            )
            : (

              <div>

                <h1>
                  Analytics
                </h1>

                <p>
                  Review player performance and identify training areas.
                </p>

              </div>

            )
        }

      </header>


      {
        analyticsLoading &&
        singleMatch && (

          <p className="empty-state">
            Loading analytics...
          </p>

        )
      }


      {
        analyticsError &&
        singleMatch && (

          <p className="empty-state">
            {analyticsError}
          </p>

        )
      }


      {
        !singleMatch &&
        players.length === 0
          ? (

            <p className="empty-state">
              Add a player on the Players page to see analytics.
            </p>

          )
          : (

            <>

              {
                !singleMatch && (

                  <AnalyticsFilters
                    players={
                      players
                    }

                    selectedPlayerId={
                      selectedPlayerId
                    }

                    onPlayerChange={
                      setSelectedPlayerId
                    }

                    period={
                      period
                    }

                    onPeriodChange={
                      setPeriod
                    }
                  />

                )
              }


              {
                periodMatches.length === 0
                  ? (

                    <p className="empty-state">

                      No matches recorded yet for{" "}

                      {
                        selectedPlayer
                          ? fullName(
                              selectedPlayer
                            )
                          : "this player"
                      }.

                    </p>

                  )
                  : (

                    <>

                      <section className="summary-grid">

                        {
                          summaryStats.map(
                            (stat) => (

                              <StatCard
                                key={
                                  stat.title
                                }

                                title={
                                  stat.title
                                }

                                value={
                                  stat.value
                                }

                                description={
                                  stat.description
                                }
                              />

                            )
                          )
                        }

                      </section>


                      <section className="analytics-grid">

                        <ServeStats
                          stats={
                            pointStats
                          }
                        />

                        <PerformanceRadar
                          metrics={
                            radarMetrics
                          }
                        />

                      </section>


                      {
                        singleMatch
                          ? (

                            <MatchMomentum
                              values={
                                momentumValues
                              }
                            />

                          )
                          : (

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

                          )
                      }

                    </>

                  )
              }


              <TrainingFocus
                player={
                  selectedPlayer
                }
              />


              {
                singleMatch && (

                  <EditableNote
                    title="Match notes"

                    icon={
                      NotesIcon
                    }

                    value={
                      singleMatch
                        .coachNotes ??
                      ""
                    }

                    placeholder="No notes yet. Click Edit to add some after the match."

                    onSave={
                      (value) =>
                        updateMatch(
                          singleMatch.id,
                          {
                            coachNotes:
                              value ||
                              undefined,
                          }
                        )
                    }
                  />

                )
              }

            </>

          )
      }

    </div>

  );

};


export default AnalyticsPage;