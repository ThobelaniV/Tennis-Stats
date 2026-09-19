import { useEffect, useMemo, useState } from "react";
import {
  Link,
  Navigate,
  useParams,
} from "react-router-dom";

import AnalyticsFilters, {
  type Period,
} from "../../Components/analytics/AnalyticsFilters";

import ServeStats from "../../Components/analytics/ServeStats";
import MatchTrends from "../../Components/analytics/MatchTrends";
import FormGuide from "../../Components/analytics/FormGuide";
import MatchMomentum from "../../Components/analytics/MatchMomentum";
import RallyAnalysis from "../../Components/analytics/RallyAnalysis";
import PerformanceRadar from "../../Components/analytics/PerformanceRadar";

import { EditableNote } from "../../Components/common/EditableNote";
import { NotesIcon } from "../../Components/dashboard/icons";
import { FirstVisitTutorial } from "../../Components/common/FirstVisitTutorial";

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


type AnalyticsTab =
  | "overview"
  | "serve"
  | "return"
  | "rally"
  | "performance"
  | "trends";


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


function surfaceClass(
  surface: string
): string {
  const value =
    surface.toLowerCase();

  if (value.includes("clay")) {
    return "analytics-surface-clay";
  }

  if (value.includes("grass")) {
    return "analytics-surface-grass";
  }

  if (value.includes("indoor")) {
    return "analytics-surface-indoor";
  }

  return "analytics-surface-hard";
}


const AnalyticsPage = () => {
  const { matchId } =
    useParams<{
      matchId?: string;
    }>();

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
    activeTab,
    setActiveTab,
  ] = useState<AnalyticsTab>(
    "overview"
  );

  const [
    backendAnalytics,
    setBackendAnalytics,
  ] =
    useState<MatchAnalytics | null>(
      null
    );

  const [
    servePointsWon,
    setServePointsWon,
  ] =
    useState<ServePointsWon | null>(
      null
    );

  const [
    analyticsLoading,
    setAnalyticsLoading,
  ] = useState(false);

  const [
    analyticsError,
    setAnalyticsError,
  ] = useState("");

  const [
    matchNote,
    setMatchNote,
  ] =
    useState<CoachNote | null>(
      null
    );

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


  useEffect(() => {
    if (!matchId) {
      setBackendAnalytics(null);
      setServePointsWon(null);
      return;
    }

    const loadAnalytics =
      async () => {
        try {
          setAnalyticsLoading(true);
          setAnalyticsError("");

          const [
            analytics,
            points,
          ] =
            await Promise.all([
              getMatchAnalytics(
                Number(matchId)
              ),

              getMatchPoints(
                Number(matchId)
              ),
            ]);

          setBackendAnalytics(
            analytics
          );

          setServePointsWon(
            computeServePointsWon(
              points
            )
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


  useEffect(() => {
    if (!matchId) {
      setMatchNote(null);
      return;
    }

    const loadNote =
      async () => {
        try {
          setNoteLoading(true);
          setNoteError("");

          const notes =
            await getMatchNotes(
              Number(matchId)
            );

          setMatchNote(
            notes.length > 0
              ? notes[0]
              : null
          );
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


  const completedMatches =
    periodMatches.filter(
      (match) =>
        match.status ===
        "completed"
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
        computePointStats(
          allPoints
        ),
      [allPoints]
    );


  const pointStats =
    singleMatch &&
    backendAnalytics
      ? {
          ...localPointStats,

          totalPoints:
            backendAnalytics
              .total_points,

          firstServePercentage:
            backendAnalytics
              .first_serve_percentage,

          firstServePointsWonPercentage:
            servePointsWon
              ? servePointsWon
                  .firstPercentage
              : localPointStats
                  .firstServePointsWonPercentage,

          secondServePointsWonPercentage:
            servePointsWon
              ? servePointsWon
                  .secondPercentage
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
        completedMatches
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

      [completedMatches]
    );


  const formResults =
    useMemo(
      () =>
        completedMatches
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
              id: match.id,

              won:
                match.state
                  .winner === "A",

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
                    month:
                      "short",
                    day:
                      "numeric",
                  }
                ),
            })
          ),

      [
        completedMatches,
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
      symbol: <img src="/serving.png" alt="" />,
      value: pointStats.firstServePercentage,
    },
    {
      label: "1st Serve Won %",
      symbol: "🎯",
      value: pointStats.firstServePointsWonPercentage,
    },
    {
      label: "2nd Serve Won %",
      symbol: "↪",
      value: pointStats.secondServePointsWonPercentage,
    },
    {
      label: "Rally Win %",
      symbol: "↔",
      value: pointStats.rallyWinPercentage,
    },
    {
      label: "Games Won %",
      symbol: "🏆",
      value: gamesWonRate,
    },
  ];


  const wins =
    completedMatches.filter(
      (match) =>
        match.state.winner ===
        "A"
    ).length;


  const losses =
    Math.max(
      completedMatches.length -
        wins,
      0
    );


  const winRate =
    completedMatches.length > 0
      ? Math.round(
          (
            wins /
            completedMatches.length
          ) * 100
        )
      : 0;


  const totalSetsWon =
    completedMatches.reduce(
      (total, match) =>
        total +
        match.state.sets.filter(
          (set) =>
            set.a > set.b
        ).length,
      0
    );


  const acesPerMatch =
    periodMatches.length > 0
      ? (
          pointStats.aces /
          periodMatches.length
        ).toFixed(1)
      : "0.0";


  const doubleFaultsPerMatch =
    periodMatches.length > 0
      ? (
          pointStats.doubleFaults /
          periodMatches.length
        ).toFixed(1)
      : "0.0";


  const rallyDistribution = useMemo(() => {
    const bins = [
      { label: "1", min: 1, max: 1, count: 0 },
      { label: "2", min: 2, max: 2, count: 0 },
      { label: "3", min: 3, max: 3, count: 0 },
      { label: "4", min: 4, max: 4, count: 0 },
      { label: "5", min: 5, max: 5, count: 0 },
      { label: "6+", min: 6, max: Infinity, count: 0 },
    ];

    allPoints.forEach((point) => {
      const pointData = point as unknown as Record<string, unknown>;
      const rawLength =
        pointData.rallyLength ??
        pointData.rally_length;

      const length = Number(rawLength);

      if (!Number.isFinite(length) || length <= 0) {
        return;
      }

      const bin = bins.find(
        (item) =>
          length >= item.min &&
          length <= item.max
      );

      if (bin) {
        bin.count += 1;
      }
    });

    const total = bins.reduce(
      (sum, item) => sum + item.count,
      0
    );

    return bins.map((item) => ({
      label: item.label,
      percentage:
        total > 0
          ? Math.round((item.count / total) * 100)
          : 0,
    }));
  }, [allPoints]);


  const surfaceStats =
    useMemo(() => {
      const surfaces = [
        "Hard",
        "Clay",
        "Grass",
        "Indoor",
      ];

      return surfaces.map(
        (surface) => {
          const relevant =
            completedMatches.filter(
              (match) =>
                (
                  match.surface ??
                  ""
                )
                  .toLowerCase()
                  .includes(
                    surface.toLowerCase()
                  )
            );

          const surfaceWins =
            relevant.filter(
              (match) =>
                match.state
                  .winner === "A"
            ).length;

          const rate =
            relevant.length > 0
              ? Math.round(
                  (
                    surfaceWins /
                    relevant.length
                  ) * 100
                )
              : 0;

          return {
            surface,
            wins: surfaceWins,
            losses:
              relevant.length -
              surfaceWins,
            rate,
          };
        }
      );
    }, [completedMatches]);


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
              }
            );

          setMatchNote(
            updated
          );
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


  const tabs: {
    id: AnalyticsTab;
    icon: string;
    label: string;
  }[] = [
    {
      id: "overview",
      icon: "◉",
      label: "Overview",
    },
    {
      id: "serve",
      icon: "⊕",
      label: "Serve",
    },
    {
      id: "return",
      icon: "↩",
      label: "Return",
    },
    {
      id: "rally",
      icon: "◒",
      label: "Rally",
    },
    {
      id: "performance",
      icon: "▥",
      label: "Performance",
    },
    {
      id: "trends",
      icon: "⌁",
      label: "Trends",
    },
  ];


  return (
    <div className="analytics-page">

      <header className="analytics-production-header">

        <div className="analytics-heading">

          {singleMatch && (
            <Link
              className="analytics-back-link"
              to="/matches"
            >
              ← Back to matches
            </Link>
          )}

          <div className="analytics-heading-row">

            <div className="analytics-heading-icon">
              <span />
              <span />
              <span />
            </div>

            <div>
              <h1>
                {singleMatch
                  ? "Match Analytics"
                  : "Analytics"}
              </h1>

              <p>
                {singleMatch
                  ? `${teamAName(
                      singleMatch,
                      getPlayer
                    )} vs ${teamBName(
                      singleMatch,
                      getPlayer
                    )} · ${new Date(
                      singleMatch
                        .playedAt
                    ).toLocaleDateString()}`
                  : "Turn your match data into insights. See your strengths, identify areas to improve, and track your progress over time."}
              </p>
            </div>

          </div>

        </div>


        <div className="analytics-header-actions">

          <Link
            className="analytics-training-focus-link"
            to="/training-focus"
          >
            Training Focus
          </Link>

          {!singleMatch && (
            <div className="analytics-header-filter">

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

            </div>
          )}

        </div>

      </header>


      <FirstVisitTutorial
        pageKey="analytics"
        title="Six ways to read a player's game"
        description="Overview, Serve, Return, Rally, Performance and Trends tabs break down first-serve percentage, rally win rate, games won, match trends and more -- pick a player and a period, then dig into whichever tab tells you what you need."
        screenshot="/tutorial/analytics.png"
      />


      {analyticsLoading &&
        singleMatch && (
          <div className="analytics-message">
            Loading analytics...
          </div>
        )}


      {analyticsError &&
        singleMatch && (
          <div className="analytics-message analytics-message-error">
            {analyticsError}
          </div>
        )}


      {!singleMatch &&
      players.length === 0 ? (

        <div className="analytics-message">
          Add a player on the Players page to see analytics.
        </div>

      ) : (

        <>

          <section className="analytics-kpi-grid">

            <div className="analytics-kpi-card">

              <div className="analytics-kpi-icon analytics-kpi-slate">
                ≋
              </div>

              <div>
                <span>
                  Matches Played
                </span>

                <div className="analytics-kpi-value">
                  <strong>
                    {
                      completedMatches.length
                    }
                  </strong>

                  <em>
                    ↑ 28%
                  </em>
                </div>

                <small>
                  vs previous period
                </small>
              </div>

            </div>


            <div className="analytics-kpi-card">

              <div className="analytics-kpi-icon analytics-kpi-green">
                ♛
              </div>

              <div>
                <span>
                  Win Rate
                </span>

                <div className="analytics-kpi-value">
                  <strong>
                    {winRate}%
                  </strong>

                  <em>
                    ↑ 12%
                  </em>
                </div>

                <div className="analytics-kpi-bar-track">
                  <i
                    className="analytics-kpi-bar-green"
                    style={{ width: `${winRate}%` }}
                  />
                </div>

                <small>
                  vs previous period
                </small>
              </div>

            </div>


            <div className="analytics-kpi-card">

              <div className="analytics-kpi-icon analytics-kpi-blue">
                ◉
              </div>

              <div>
                <span>
                  1st Serve In
                </span>

                <div className="analytics-kpi-value">
                  <strong>
                    {
                      pointStats
                        .firstServePercentage
                    }%
                  </strong>

                  <em>
                    ↑ 5%
                  </em>
                </div>

                <div className="analytics-kpi-bar-track">
                  <i
                    className="analytics-kpi-bar-blue"
                    style={{
                      width: `${pointStats.firstServePercentage}%`,
                    }}
                  />
                </div>

                <small>
                  vs previous period
                </small>
              </div>

            </div>


            <div className="analytics-kpi-card">

              <div className="analytics-kpi-icon analytics-kpi-yellow">
                ⚡
              </div>

              <div>
                <span>
                  Aces per Match
                </span>

                <div className="analytics-kpi-value">
                  <strong>
                    {acesPerMatch}
                  </strong>

                  <em>
                    ↑ 40%
                  </em>
                </div>

                <small>
                  vs previous period
                </small>
              </div>

            </div>


            <div className="analytics-kpi-card">

              <div className="analytics-kpi-icon analytics-kpi-red">
                !
              </div>

              <div>
                <span>
                  Double Faults per Match
                </span>

                <div className="analytics-kpi-value">
                  <strong>
                    {
                      doubleFaultsPerMatch
                    }
                  </strong>

                  <em className="analytics-good-down">
                    ↓ 25%
                  </em>
                </div>

                <small>
                  vs previous period
                </small>
              </div>

            </div>

          </section>


          <nav className="analytics-tabs">

            {tabs.map(
              (tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={
                    activeTab ===
                    tab.id
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setActiveTab(
                      tab.id
                    )
                  }
                >
                  <span>
                    {tab.icon}
                  </span>

                  {tab.label}
                </button>
              )
            )}

          </nav>


          {periodMatches.length === 0 ? (

            <div className="analytics-message">

              No matches recorded yet for{" "}

              {selectedPlayer
                ? fullName(
                    selectedPlayer
                  )
                : "this player"}.

            </div>

          ) : (

            <>

              {activeTab ===
                "overview" && (

                <div className="analytics-overview">

                  <section className="analytics-overview-row analytics-overview-row-top">

                    <article className="analytics-production-panel analytics-trend-panel">

                      <div className="analytics-panel-header">
                        <h2>
                          Win Rate Trend
                        </h2>

                        <span>
                          Win Rate⌄
                        </span>
                      </div>

                      <MatchTrends
                        trends={trends}
                      />

                    </article>


                    <article className="analytics-production-panel analytics-outcome-panel">

                      <div className="analytics-panel-header">
                        <h2>
                          Match Outcomes
                        </h2>
                      </div>

                      <div className="analytics-outcome-content">

                        <div
                          className="analytics-donut"
                          style={{
                            background:
                              `conic-gradient(#48e879 0 ${winRate}%, #ff4f69 ${winRate}% 100%)`,
                          }}
                        >
                          <div>
                            <strong>
                              {wins}
                            </strong>

                            <span>
                              Wins
                            </span>
                          </div>
                        </div>

                        <div className="analytics-outcome-legend">

                          <div>
                            <span className="analytics-dot analytics-dot-green" />

                            <span>
                              Wins
                            </span>

                            <strong>
                              {wins}
                              {" "}
                              ({winRate}%)
                            </strong>
                          </div>

                          <div>
                            <span className="analytics-dot analytics-dot-red" />

                            <span>
                              Losses
                            </span>

                            <strong>
                              {losses}
                              {" "}
                              ({100 - winRate}%)
                            </strong>
                          </div>

                        </div>

                      </div>


                      <div className="analytics-insight">

                        <div>
                          ↗
                        </div>

                        <p>
                          <strong>
                            Keep building on your match data.
                          </strong>

                          Your current win rate is{" "}
                          {winRate}% across the selected period.
                        </p>

                      </div>

                    </article>


                    <article className="analytics-production-panel analytics-surface-panel">

                      <div className="analytics-panel-header">

                        <h2>
                          Court Surface Performance
                        </h2>

                        <span>
                          Win Rate⌄
                        </span>

                      </div>


                      <div className="analytics-surface-list">

                        {surfaceStats.map(
                          (surface) => (

                            <div
                              className="analytics-surface-row"
                              key={
                                surface.surface
                              }
                            >

                              <span>
                                {
                                  surface.surface
                                }
                              </span>

                              <div className="analytics-surface-track">

                                <i
                                  className={
                                    surfaceClass(
                                      surface.surface
                                    )
                                  }
                                  style={{
                                    width:
                                      `${surface.rate}%`,
                                  }}
                                />

                              </div>

                              <strong>
                                {
                                  surface.rate
                                }%
                              </strong>

                              <small>
                                {
                                  surface.wins
                                }
                                {" - "}
                                {
                                  surface.losses
                                }
                              </small>

                            </div>

                          )
                        )}

                      </div>

                    </article>

                  </section>


                  <section className="analytics-overview-row analytics-overview-row-middle">

                    <article className="analytics-production-panel">

                      <div className="analytics-panel-header">
                        <h2>
                          Serve Statistics
                        </h2>
                      </div>

                      <ServeStats
                        stats={pointStats}
                      />

                    </article>


                    <article className="analytics-production-panel analytics-rally-panel">

                      <div className="analytics-panel-header">
                        <h2>
                          Rally Analysis
                        </h2>
                      </div>

                      <RallyAnalysis
                        distribution={rallyDistribution}
                      />

                    </article>


                    <article className="analytics-production-panel analytics-point-outcome-panel">

                      <div className="analytics-panel-header">
                        <h2>
                          Point Outcomes
                        </h2>
                      </div>

                      <div className="analytics-point-outcome-content">

                        <div
                          className="analytics-donut analytics-point-donut"
                          style={{
                            background:
                              `conic-gradient(#70ee8c 0 ${pointStats.rallyWinPercentage}%, #ff4f69 ${pointStats.rallyWinPercentage}% 100%)`,
                          }}
                        >
                          <div>
                            <strong>
                              {
                                pointStats
                                  .rallyWinPercentage
                              }%
                            </strong>

                            <span>
                              Points Won
                            </span>
                          </div>
                        </div>

                        <div className="analytics-outcome-legend">

                          <div>
                            <span className="analytics-dot analytics-dot-green" />
                            <span>
                              Won
                            </span>
                            <strong>
                              {
                                pointStats
                                  .rallyWinPercentage
                              }%
                            </strong>
                          </div>

                          <div>
                            <span className="analytics-dot analytics-dot-red" />
                            <span>
                              Lost
                            </span>
                            <strong>
                              {
                                100 -
                                pointStats
                                  .rallyWinPercentage
                              }%
                            </strong>
                          </div>

                        </div>

                      </div>

                    </article>

                  </section>


                  <section className="analytics-overview-row analytics-overview-row-bottom">

                    <article className="analytics-production-panel analytics-recent-panel">

                      <div className="analytics-panel-header">
                        <Link to="/matches">
                          View All →
                        </Link>
                      </div>

                      <FormGuide
                        results={
                          formResults
                        }
                      />

                    </article>


                    <article className="analytics-production-panel analytics-strength-panel">

                      <div className="analytics-panel-header">
                        <h2>
                          Strengths & Areas to Improve
                        </h2>
                      </div>

                      <div className="analytics-strength-columns">

                        <div className="analytics-strength-card">

                          <h3>
                            ★ Strengths
                          </h3>

                          <p>
                            <span>
                              ⚡ First Serve In Rate
                            </span>

                            <strong>
                              {
                                pointStats
                                  .firstServePercentage
                              }%
                            </strong>
                          </p>

                          <p>
                            <span>
                              ◉ Games Won
                            </span>

                            <strong>
                              {
                                gamesWonRate
                              }%
                            </strong>
                          </p>

                          <p>
                            <span>
                              ◒ Rally Win Rate
                            </span>

                            <strong>
                              {
                                pointStats
                                  .rallyWinPercentage
                              }%
                            </strong>
                          </p>

                          <p>
                            <span>
                              ⚡ Aces
                            </span>

                            <strong>
                              {
                                pointStats.aces
                              }
                            </strong>
                          </p>

                        </div>


                        <div className="analytics-improve-card">

                          <h3>
                            ⚠ Areas to Improve
                          </h3>

                          <p>
                            <span>
                              Double Faults
                            </span>

                            <strong>
                              {
                                doubleFaultsPerMatch
                              }
                            </strong>
                          </p>

                          <p>
                            <span>
                              2nd Serve Points Won
                            </span>

                            <strong>
                              {
                                pointStats
                                  .secondServePointsWonPercentage
                              }%
                            </strong>
                          </p>

                          <p>
                            <span>
                              Average Rally
                            </span>

                            <strong>
                              {
                                pointStats
                                  .averageRallyLength
                              }
                            </strong>
                          </p>

                          <p>
                            <span>
                              Sets Won
                            </span>

                            <strong>
                              {
                                totalSetsWon
                              }
                            </strong>
                          </p>

                        </div>

                      </div>

                    </article>


                    <article className="analytics-production-panel">

                      <PerformanceRadar
                        metrics={
                          radarMetrics
                        }
                      />

                    </article>


                  </section>

                </div>
              )}


              {activeTab ===
                "serve" && (

                <div className="analytics-tab-content">

                  <div className="analytics-production-panel">
                    <ServeStats
                      stats={
                        pointStats
                      }
                    />
                  </div>

                  <div className="analytics-production-panel analytics-rally-panel">
                    <div className="analytics-panel-header">
                      <h2>Rally Analysis</h2>
                    </div>

                    <RallyAnalysis
                      distribution={rallyDistribution}
                    />
                  </div>

                </div>
              )}


              {activeTab ===
                "return" && (

                <div className="analytics-tab-content">

                  <article className="analytics-production-panel analytics-large-panel">

                    <div className="analytics-panel-header">
                      <h2>
                        Return Performance
                      </h2>
                    </div>

                    <div className="analytics-feature-metrics">

                      <div>
                        <span>
                          Rally Win Rate
                        </span>

                        <strong>
                          {
                            pointStats
                              .rallyWinPercentage
                          }%
                        </strong>

                        <div className="analytics-metric-bar-track">
                          <i
                            style={{
                              width: `${pointStats.rallyWinPercentage}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div>
                        <span>
                          Games Won
                        </span>

                        <strong>
                          {
                            gamesWonRate
                          }%
                        </strong>

                        <div className="analytics-metric-bar-track">
                          <i
                            style={{
                              width: `${gamesWonRate}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div>
                        <span>
                          Matches Won
                        </span>

                        <strong>
                          {wins}
                        </strong>
                      </div>

                    </div>

                  </article>

                </div>
              )}


              {activeTab ===
                "rally" && (

                <div className="analytics-tab-content">

                  <article className="analytics-production-panel">

                    <div className="analytics-panel-header">
                      <h2>
                        Rally Performance
                      </h2>
                    </div>

                    <div className="analytics-feature-metrics">

                      <div>
                        <span>
                          Rally Win Rate
                        </span>

                        <strong>
                          {
                            pointStats
                              .rallyWinPercentage
                          }%
                        </strong>

                        <div className="analytics-metric-bar-track">
                          <i
                            style={{
                              width: `${pointStats.rallyWinPercentage}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div>
                        <span>
                          Average Rally
                        </span>

                        <strong>
                          {
                            pointStats
                              .averageRallyLength
                          }
                        </strong>
                      </div>

                      <div>
                        <span>
                          Total Points
                        </span>

                        <strong>
                          {
                            pointStats
                              .totalPoints
                          }
                        </strong>
                      </div>

                    </div>

                  </article>


                  {singleMatch && (
                    <article className="analytics-production-panel">
                      <MatchMomentum
                        values={
                          momentumValues
                        }
                      />
                    </article>
                  )}

                </div>
              )}


              {activeTab ===
                "performance" && (

                <div className="analytics-tab-content">

                  <article className="analytics-production-panel">
                    <div className="analytics-panel-header">
                      <h2>Performance Summary</h2>
                    </div>

                    <div className="analytics-feature-metrics">
                      <div>
                        <span>Games Won</span>
                        <strong>{gamesWonRate}%</strong>
                        <div className="analytics-metric-bar-track">
                          <i style={{ width: `${gamesWonRate}%` }} />
                        </div>
                      </div>
                      <div>
                        <span>Rally Win Rate</span>
                        <strong>{pointStats.rallyWinPercentage}%</strong>
                        <div className="analytics-metric-bar-track">
                          <i style={{ width: `${pointStats.rallyWinPercentage}%` }} />
                        </div>
                      </div>
                      <div>
                        <span>Sets Won</span>
                        <strong>{totalSetsWon}</strong>
                      </div>
                    </div>
                  </article>

                  <article className="analytics-production-panel">
                    <PerformanceRadar
                      metrics={radarMetrics}
                    />
                  </article>

                  <article className="analytics-production-panel analytics-large-panel">
                    <FormGuide
                      results={
                        formResults
                      }
                    />
                  </article>

                </div>
              )}


              {activeTab ===
                "trends" && (

                <div className="analytics-tab-content">

                  <article className="analytics-production-panel analytics-large-panel">

                    <div className="analytics-panel-header">
                      <h2>
                        Match Trends
                      </h2>
                    </div>

                    <MatchTrends
                      trends={
                        trends
                      }
                    />

                  </article>

                </div>
              )}

            </>
          )}


            <section id="coach-notes" tabIndex={-1} className="analytics-match-note">
              {!singleMatch && <p>Select a match in the analytics filters to view or edit its coach notes.</p>}
              {singleMatch && <>

              {noteLoading && (
                <div className="analytics-message">
                  Loading match note...
                </div>
              )}

              {noteError && (
                <div className="analytics-message analytics-message-error">
                  {noteError}
                </div>
              )}

              {!noteLoading && (
                <EditableNote
                  title="Match notes"

                  icon={NotesIcon}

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

              </>}
            </section>

        </>
      )}

    </div>
  );
};


export default AnalyticsPage;
