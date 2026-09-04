import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
  Navigate,
  useParams,
} from "react-router-dom";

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

import {
  EditableNote,
} from "../../Components/common/EditableNote";

import {
  NotesIcon,
} from "../../Components/dashboard/icons";

import {
  useData,
} from "../../context/DataContext";

import {
  computePointStats,
  momentumSeries,
} from "../../utils/pointStats";

import {
  fullName,
} from "../../utils/playerName";

import {
  teamAName,
  teamBName,
} from "../../utils/matchDisplay";

import {
  formatMatchScore,
} from "../../utils/tennisScoring";

import {
  getMatchAnalytics,
  type MatchAnalytics,
} from "../../services/analyticsService";

import {
  getMatchPoints,
  type Point,
} from "../../services/pointService";

import {
  getMatchNotes,
  createNote,
  updateNote,
  type CoachNote,
} from "../../services/noteService";

import type {
  Match,
} from "../../types";

import "./AnalyticsPage.css";


interface AnalyticsStats {
  totalPoints: number;

  aces: number;
  doubleFaults: number;

  firstServePercentage: number;
  firstServePointsWonPercentage: number;
  secondServePointsWonPercentage: number;

  rallyWinPercentage: number;
  averageRallyLength: number;
}


function gamesWonPercentage(
  match: Match
): number {

  const totalGames =
    match.state.sets.reduce(
      (
        sum,
        set
      ) =>
        sum +
        set.a +
        set.b,
      0
    );


  if (totalGames === 0) {
    return 0;
  }


  const gamesWon =
    match.state.sets.reduce(
      (
        sum,
        set
      ) =>
        sum +
        set.a,
      0
    );


  return Math.round(
    (
      gamesWon /
      totalGames
    ) *
      100
  );
}


/*
 * Calculate aggregate analytics from
 * persisted backend Point rows.
 *
 * This is used for Last 5 / Last 10 / All
 * so the selected period remains accurate.
 */
function calculateBackendPointStats(
  points: Point[]
): AnalyticsStats {

  const totalPoints =
    points.length;


  const firstServePoints =
    points.filter(
      point =>
        point.serve_number === 1
    );


  const secondServePoints =
    points.filter(
      point =>
        point.serve_number === 2
    );


  const aces =
    points.filter(
      point =>
        point.serve_result ===
        "ACE"
    ).length;


  const doubleFaults =
    points.filter(
      point =>
        point.serve_result ===
        "DOUBLE_FAULT"
    ).length;


  const wonOnServe = (
    point: Point
  ) =>
    point.serve_result ===
      "ACE" ||
    (
      point.serve_result ===
        "IN" &&
      point.rally_outcome ===
        "WON"
    );


  const firstServePointsWon =
    firstServePoints.filter(
      wonOnServe
    ).length;


  const secondServePointsWon =
    secondServePoints.filter(
      wonOnServe
    ).length;


  const rallyPoints =
    points.filter(
      point =>
        point.rally_outcome !==
        null
    );


  const rallyWins =
    rallyPoints.filter(
      point =>
        point.rally_outcome ===
        "WON"
    ).length;


  const rallyLengths =
    points
      .map(
        point =>
          point.rally_length
      )
      .filter(
        (
          length
        ): length is number =>
          length !== null
      );


  const percentage = (
    numerator: number,
    denominator: number
  ) => {

    if (denominator === 0) {
      return 0;
    }

    return Math.round(
      (
        numerator /
        denominator
      ) *
        10000
    ) /
      100;
  };


  const averageRallyLength =
    rallyLengths.length > 0
      ? Math.round(
          (
            rallyLengths.reduce(
              (
                total,
                length
              ) =>
                total +
                length,
              0
            ) /
            rallyLengths.length
          ) *
            100
        ) /
          100
      : 0;


  return {
    totalPoints,

    aces,
    doubleFaults,

    firstServePercentage:
      percentage(
        firstServePoints.length,
        totalPoints
      ),

    firstServePointsWonPercentage:
      percentage(
        firstServePointsWon,
        firstServePoints.length
      ),

    secondServePointsWonPercentage:
      percentage(
        secondServePointsWon,
        secondServePoints.length
      ),

    rallyWinPercentage:
      percentage(
        rallyWins,
        rallyPoints.length
      ),

    averageRallyLength,
  };
}


const AnalyticsPage = () => {

  const {
    matchId,
  } =
    useParams<{
      matchId?: string;
    }>();


  const {
    players,
    matches,
    getPlayer,
    loading: dataLoading,
  } =
    useData();


  const [
    selectedPlayerId,
    setSelectedPlayerId,
  ] =
    useState(
      () =>
        players[0]?.id ??
        ""
    );


  const [
    period,
    setPeriod,
  ] =
    useState<Period>(
      "5"
    );


  /*
   * Single-match analytics returned
   * directly by FastAPI.
   */
  const [
    backendAnalytics,
    setBackendAnalytics,
  ] =
    useState<
      MatchAnalytics | null
    >(
      null
    );


  /*
   * Persisted backend points used for
   * Last 5 / Last 10 / All analytics.
   */
  const [
    backendPeriodPoints,
    setBackendPeriodPoints,
  ] =
    useState<
      Point[] | null
    >(
      null
    );


  const [
    analyticsLoading,
    setAnalyticsLoading,
  ] =
    useState(
      false
    );


  const [
    analyticsError,
    setAnalyticsError,
  ] =
    useState(
      ""
    );


  /*
   * Coach note stored in AWS.
   */
  const [
    matchNote,
    setMatchNote,
  ] =
    useState<
      CoachNote | null
    >(
      null
    );


  const [
    noteLoading,
    setNoteLoading,
  ] =
    useState(
      false
    );


  const [
    noteError,
    setNoteError,
  ] =
    useState(
      ""
    );


  const singleMatch =
    matchId
      ? matches.find(
          match =>
            String(
              match.id
            ) ===
            String(
              matchId
            )
        )
      : undefined;


  /*
   * Keep player selection valid.
   */
  useEffect(
    () => {

      if (
        !matchId &&
        players.length > 0 &&
        !players.some(
          player =>
            player.id ===
            selectedPlayerId
        )
      ) {

        setSelectedPlayerId(
          players[0].id
        );
      }

    },
    [
      matchId,
      players,
      selectedPlayerId,
    ]
  );


  const effectivePlayerId =
    singleMatch
      ? singleMatch.playerAId
      : selectedPlayerId;


  const selectedPlayer =
    getPlayer(
      effectivePlayerId
    );


  /*
   * All matches belonging to the
   * currently selected player.
   */
  const playerMatches =
    useMemo(
      () =>
        matches
          .filter(
            match =>
              match.playerAId ===
              effectivePlayerId
          )
          .slice()
          .sort(
            (
              a,
              b
            ) =>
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


  /*
   * Apply Last 5 / Last 10 / All
   * filtering before loading points.
   */
  const periodMatches =
    useMemo(
      () => {

        if (singleMatch) {
          return [
            singleMatch,
          ];
        }


        if (
          period ===
          "all"
        ) {
          return playerMatches;
        }


        return playerMatches.slice(
          0,
          Number(
            period
          )
        );

      },
      [
        singleMatch,
        period,
        playerMatches,
      ]
    );


  /*
   * Stable key used to trigger backend
   * requests when the selected match
   * period changes.
   */
  const periodMatchKey =
    useMemo(
      () =>
        periodMatches
          .map(
            match =>
              String(
                match.id
              )
          )
          .join(
            ","
          ),

      [
        periodMatches,
      ]
    );


  /*
   * Load single-match analytics
   * from backend.
   *
   * The backend now returns:
   * - first serve %
   * - first serve points won %
   * - second serve points won %
   * - aces
   * - double faults
   * - rally win %
   * - average rally length
   */
  useEffect(
    () => {

      if (!matchId) {

        setBackendAnalytics(
          null
        );

        return;
      }


      const loadAnalytics =
        async () => {

          try {

            setAnalyticsLoading(
              true
            );

            setAnalyticsError(
              ""
            );


            const analytics =
              await getMatchAnalytics(
                Number(
                  matchId
                )
              );


            setBackendAnalytics(
              analytics
            );

          } catch (error) {

            console.error(
              "Failed to load match analytics:",
              error
            );


            setAnalyticsError(
              "Could not load analytics from the database."
            );

          } finally {

            setAnalyticsLoading(
              false
            );
          }
        };


      loadAnalytics();

    },
    [
      matchId,
    ]
  );


  /*
   * Load persisted point rows for
   * multi-match analytics.
   *
   * PostgreSQL is now the source of
   * truth for the summary statistics.
   */
  useEffect(
    () => {

      if (singleMatch) {

        setBackendPeriodPoints(
          null
        );

        return;
      }


      if (
        periodMatches.length === 0
      ) {

        setBackendPeriodPoints(
          []
        );

        setAnalyticsError(
          ""
        );

        return;
      }


      const loadPeriodPoints =
        async () => {

          try {

            setAnalyticsLoading(
              true
            );

            setAnalyticsError(
              ""
            );


            const pointGroups =
              await Promise.all(
                periodMatches.map(
                  match =>
                    getMatchPoints(
                      Number(
                        match.id
                      )
                    )
                )
              );


            const points =
              pointGroups.flat();


            setBackendPeriodPoints(
              points
            );

          } catch (error) {

            console.error(
              "Failed to load player analytics points:",
              error
            );


            setBackendPeriodPoints(
              null
            );


            setAnalyticsError(
              "Could not load analytics from the database."
            );

          } finally {

            setAnalyticsLoading(
              false
            );
          }
        };


      loadPeriodPoints();

    },
    [
      singleMatch,
      periodMatchKey,
      periodMatches,
    ]
  );


  /*
   * Load coach note from AWS.
   */
  useEffect(
    () => {

      if (!matchId) {

        setMatchNote(
          null
        );

        return;
      }


      const loadNote =
        async () => {

          try {

            setNoteLoading(
              true
            );

            setNoteError(
              ""
            );


            const notes =
              await getMatchNotes(
                Number(
                  matchId
                )
              );


            /*
             * MatchPoint currently
             * displays one main note
             * per match.
             */
            if (
              notes.length >
              0
            ) {

              setMatchNote(
                notes[0]
              );

            } else {

              setMatchNote(
                null
              );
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

            setNoteLoading(
              false
            );
          }
        };


      loadNote();

    },
    [
      matchId,
    ]
  );


  /*
   * Local point logs remain useful for
   * Match Momentum because live_state
   * stores the full frontend point log.
   */
  const localPoints =
    useMemo(
      () =>
        periodMatches.flatMap(
          match =>
            match.pointLog ??
            []
        ),

      [
        periodMatches,
      ]
    );


  const localPointStats =
    useMemo(
      () =>
        computePointStats(
          localPoints
        ),

      [
        localPoints,
      ]
    );


  /*
   * Multi-match statistics calculated
   * from persisted backend rows.
   */
  const backendPeriodStats =
    useMemo(
      () => {

        if (
          backendPeriodPoints ===
          null
        ) {
          return null;
        }


        return calculateBackendPointStats(
          backendPeriodPoints
        );

      },
      [
        backendPeriodPoints,
      ]
    );


  /*
   * Choose the correct source.
   *
   * Single match:
   * FastAPI /matches/{id}/analytics
   *
   * Multiple matches:
   * persisted Point rows for the
   * selected Last 5 / 10 / All period.
   *
   * Local values remain a fallback while
   * backend data is loading.
   */
  const pointStats:
    AnalyticsStats =
      singleMatch &&
      backendAnalytics
        ? {
            totalPoints:
              backendAnalytics
                .total_points,

            aces:
              backendAnalytics
                .aces,

            doubleFaults:
              backendAnalytics
                .double_faults,

            firstServePercentage:
              backendAnalytics
                .first_serve_percentage,

            firstServePointsWonPercentage:
              backendAnalytics
                .first_serve_points_won_percentage,

            secondServePointsWonPercentage:
              backendAnalytics
                .second_serve_points_won_percentage,

            rallyWinPercentage:
              backendAnalytics
                .rally_win_percentage,

            averageRallyLength:
              backendAnalytics
                .average_rally_length,
          }
        : backendPeriodStats ??
          {
            totalPoints:
              localPointStats
                .totalPoints,

            aces:
              localPointStats
                .aces,

            doubleFaults:
              localPointStats
                .doubleFaults,

            firstServePercentage:
              localPointStats
                .firstServePercentage,

            firstServePointsWonPercentage:
              localPointStats
                .firstServePointsWonPercentage,

            secondServePointsWonPercentage:
              localPointStats
                .secondServePointsWonPercentage,

            rallyWinPercentage:
              localPointStats
                .rallyWinPercentage,

            averageRallyLength:
              localPointStats
                .averageRallyLength,
          };


  const trends =
    useMemo(
      () =>
        periodMatches
          .filter(
            match =>
              match.status ===
              "completed"
          )
          .slice()
          .sort(
            (
              a,
              b
            ) =>
              a.playedAt >
              b.playedAt
                ? 1
                : -1
          )
          .map(
            match => ({
              label:
                new Date(
                  match.playedAt
                )
                  .toLocaleDateString(
                    undefined,
                    {
                      month:
                        "short",

                      day:
                        "numeric",
                    }
                  ),

              performance:
                gamesWonPercentage(
                  match
                ),
            })
          ),

      [
        periodMatches,
      ]
    );


  const formResults =
    useMemo(
      () =>
        periodMatches
          .filter(
            match =>
              match.status ===
              "completed"
          )
          .slice()
          .sort(
            (
              a,
              b
            ) =>
              a.playedAt >
              b.playedAt
                ? 1
                : -1
          )
          .map(
            match => ({
              id:
                match.id,

              won:
                match.state
                  .winner ===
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
                )
                  .toLocaleDateString(
                    undefined,
                    {
                      month:
                        "short",

                      day:
                        "numeric",
                    }
                  ),
            })
          ),

      [
        periodMatches,
        getPlayer,
      ]
    );


  /*
   * Match momentum still uses the rich
   * frontend PointData because backend
   * Point rows currently do not store
   * the server side.
   */
  const momentumValues =
    useMemo(
      () =>
        momentumSeries(
          localPoints
        ),

      [
        localPoints,
      ]
    );


  const totalGames =
    periodMatches.reduce(
      (
        sum,
        match
      ) =>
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
      (
        sum,
        match
      ) =>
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
          ) *
            100
        )
      : 0;


  const radarMetrics = [
    {
      label:
        "1st Serve %",

      symbol:
        "🎾",

      value:
        pointStats
          .firstServePercentage,
    },

    {
      label:
        "1st Serve Won %",

      symbol:
        "🎯",

      value:
        pointStats
          .firstServePointsWonPercentage,
    },

    {
      label:
        "2nd Serve Won %",

      symbol:
        "↪",

      value:
        pointStats
          .secondServePointsWonPercentage,
    },

    {
      label:
        "Rally Win %",

      symbol:
        "↔",

      value:
        pointStats
          .rallyWinPercentage,
    },

    {
      label:
        "Games Won %",

      symbol:
        "🏆",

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


  /*
   * Save match note to AWS.
   *
   * Existing note:
   * PUT /notes/{id}
   *
   * New note:
   * POST /notes
   */
  const handleSaveNote =
    async (
      value: string
    ) => {

      if (!singleMatch) {
        return;
      }


      const cleanedValue =
        value.trim();


      if (!cleanedValue) {
        return;
      }


      try {

        setNoteError(
          ""
        );


        // PUT /notes/{id} binds the full CoachNoteCreate schema, so an update
        // has to resend player_id / match_id / category too.
        const noteBody = {
          player_id:
            Number(
              singleMatch
                .playerAId
            ),

          match_id:
            Number(
              singleMatch
                .id
            ),

          note:
            cleanedValue,

          category:
            "MATCH",
        };


        if (matchNote) {

          const updated =
            await updateNote(
              matchNote.id,
              noteBody
            );


          setMatchNote(
            updated
          );

        } else {

          const created =
            await createNote(
              noteBody
            );


          setMatchNote(
            created
          );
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
    !singleMatch &&
    dataLoading
  ) {

    return (
      <div className="analytics-page">
        <p className="empty-state">
          Loading match…
        </p>
      </div>
    );
  }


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

            </h1>


            <p>

              Match analytics


              {" · "}


              {
                new Date(
                  singleMatch
                    .playedAt
                )
                  .toLocaleDateString()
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


      {
        analyticsLoading &&
        periodMatches.length >
          0 && (

          <p className="empty-state">
            Loading analytics...
          </p>

        )
      }


      {
        analyticsError && (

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

                  <div className="analytics-top-row">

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


                    <FormGuide
                      results={
                        formResults
                      }
                    />

                  </div>

                )
              }


              {
                periodMatches.length ===
                  0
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
                            stat => (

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

                            <MatchTrends
                              trends={
                                trends
                              }
                            />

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

                  <>

                    {
                      noteLoading && (

                        <p className="empty-state">
                          Loading match note...
                        </p>

                      )
                    }


                    {
                      noteError && (

                        <p className="empty-state">
                          {noteError}
                        </p>

                      )
                    }


                    {
                      !noteLoading && (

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

                      )
                    }

                  </>

                )
              }

            </>

          )
      }

    </div>
  );
};


export default AnalyticsPage;