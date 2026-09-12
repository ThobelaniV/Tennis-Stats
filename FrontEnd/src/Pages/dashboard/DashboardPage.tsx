import {
  useEffect,
  useMemo,
  useState
} from "react";

import {
  Link
} from "react-router-dom";

import {
  Card
} from "../../Components/dashboard/Card";

import {
  StatTile
} from "../../Components/dashboard/StatTile";

import {
  useData
} from "../../context/DataContext";

import {
  useAuth
} from "../../context/AuthContext";

import {
  computePlayerStats,
  rankByPerformance
} from "../../utils/playerStats";

import {
  computePointStats
} from "../../utils/pointStats";

import {
  formatMatchScore
} from "../../utils/tennisScoring";

import {
  teamAName,
  teamBName
} from "../../utils/matchDisplay";

import {
  fullName
} from "../../utils/playerName";

import {
  initials
} from "../../utils/initials";

import {
  CalendarIcon,
  MedalIcon,
  PlayersIcon,
  TrophyIcon
} from "../../Components/dashboard/icons";

import {
  GenderIcon
} from "../../Components/common/GenderIcon";

import {
  getPlayers
} from "../../services/playerService";

import {
  getMatches
} from "../../services/matchService";

import {
  adaptBackendMatch,
  adaptBackendPlayer
} from "../../utils/backendMatch";

import "./DashboardPage.css";


export function DashboardPage() {

  const {
    user
  } = useAuth();


  const {
    players,
    matches,
    getPlayer,
    upsertPlayer,
    upsertMatch
  } = useData();


  const [
    loading,
    setLoading
  ] =
    useState(true);


  const [
    loadError,
    setLoadError
  ] =
    useState<string | null>(
      null
    );


  /*
   * -----------------------------------------------------
   * Load dashboard data from FastAPI
   * -----------------------------------------------------
   *
   * The dashboard used to depend entirely on whatever
   * happened to already exist inside DataContext.
   *
   * Now the backend/database is the source of truth.
   *
   * We fetch:
   *
   * GET /players
   * GET /matches
   *
   * Then adapt the backend objects into the frontend
   * Player / Match structures and seed DataContext.
   */
  useEffect(() => {

    let cancelled =
      false;


    const loadDashboard =
      async () => {

        setLoading(
          true
        );

        setLoadError(
          null
        );


        try {

          /*
           * Players and matches are independent requests,
           * so fetch them at the same time.
           */
          const [
            backendPlayers,
            backendMatches
          ] =
            await Promise.all([
              getPlayers(),
              getMatches()
            ]);


          if (cancelled) {
            return;
          }


          /*
           * Put backend players into the shared frontend
           * store.
           */
          backendPlayers.forEach(
            backendPlayer => {

              upsertPlayer(
                adaptBackendPlayer(
                  backendPlayer
                )
              );

            }
          );


          /*
           * Put backend matches into the shared frontend
           * store.
           */
          backendMatches.forEach(
            backendMatch => {

              upsertMatch(
                adaptBackendMatch(
                  backendMatch
                )
              );

            }
          );


      } catch (error) {

        console.error(
          "Failed to load dashboard data:",
          error
        );


        if (!cancelled) {

          setLoadError(
            "Could not load the latest dashboard data."
          );

        }


      } finally {

        if (!cancelled) {

          setLoading(
            false
          );

        }

      }

    };


    loadDashboard();


    return () => {

      cancelled =
        true;

    };

  }, [
    upsertPlayer,
    upsertMatch
  ]);


  /*
   * -----------------------------------------------------
   * Match groups
   * -----------------------------------------------------
   */

  const upcoming =
    useMemo(
      () =>
        matches.filter(
          match =>
            match.status ===
            "upcoming"
        ).sort((first, second) => {
          const firstDate = first.playedAt
            ? new Date(first.playedAt).getTime()
            : Number.MAX_SAFE_INTEGER;
          const secondDate = second.playedAt
            ? new Date(second.playedAt).getTime()
            : Number.MAX_SAFE_INTEGER;

          return firstDate - secondDate;
        }),
      [
        matches
      ]
    );


  const malePlayers =
    players.filter(
      player =>
        player.sex ===
        "Male"
    ).length;


  const femalePlayers =
    players.filter(
      player =>
        player.sex ===
        "Female"
    ).length;


  const completed =
    useMemo(
      () =>
        matches.filter(
          match =>
            match.status ===
            "completed"
        ),
      [
        matches
      ]
    );


  /*
   * -----------------------------------------------------
   * Player statistics
   * -----------------------------------------------------
   */

  const playerStats =
    useMemo(
      () =>
        computePlayerStats(
          players,
          matches
        ),
      [
        players,
        matches
      ]
    );


  const funServeLeader =
    useMemo(
      () =>
        players
          .map(
            player => {
              const playerMatches =
                matches.filter(
                  match =>
                    match.playerAId ===
                    player.id
                );

              const serveStats =
                computePointStats(
                  playerMatches.flatMap(
                    match =>
                      match.pointLog ??
                      []
                  )
                );

              return {
                player,
                firstServePercentage:
                  serveStats.firstServePercentage,
                totalPoints:
                  serveStats.totalPoints
              };
            }
          )
          .filter(
            candidate =>
              candidate.totalPoints >
              0
          )
          .sort(
            (first, second) =>
              second.firstServePercentage -
              first.firstServePercentage
          )[0],
      [
        players,
        matches
      ]
    );


  /*
   * Top three players who have completed at least
   * one match.
   */
  const topPerformers =
    useMemo(
      () =>
        rankByPerformance(
          playerStats
        )
          .filter(
            stats =>
              stats.completedMatches >
              0
          )
          .slice(
            0,
            6
          ),
      [
        playerStats
      ]
    );


  /*
   * -----------------------------------------------------
   * Overall coach win rate
   * -----------------------------------------------------
   */

  const totalWins =
    playerStats.reduce(
      (
        sum,
        stats
      ) =>
        sum +
        stats.wins,
      0
    );


  const totalCompleted =
    playerStats.reduce(
      (
        sum,
        stats
      ) =>
        sum +
        stats.completedMatches,
      0
    );


  const overallWinRate =
    totalCompleted >
    0

      ? Math.round(
          (
            totalWins /
            totalCompleted
          ) *
          100
        )

      : 0;


  /*
   * -----------------------------------------------------
   * Recent completed matches
   * -----------------------------------------------------
   *
   * Prefer the actual match date rather than relying
   * on the order returned by the backend.
   */
  const recentCompleted =
    useMemo(
      () =>
        completed
          .slice()
          .sort(
            (
              first,
              second
            ) => {

              const firstTime =
                first.playedAt
                  ? new Date(
                      first.playedAt
                    ).getTime()
                  : 0;


              const secondTime =
                second.playedAt
                  ? new Date(
                      second.playedAt
                    ).getTime()
                  : 0;


              return (
                secondTime -
                firstTime
              );

            }
          ),
      [
        completed
      ]
    );


  return (

    <div className="page">

      <header className="page-header">

        <div>

          <h1>
            Welcome back
            {
              user?.name
                ? `, ${
                    user.name
                      .split(" ")[0]
                  }`
                : ""
            }
          </h1>


          <p className="page-subtitle">
            Here's what's happening across your matches.
          </p>

        </div>


        <Link
          className="btn-primary"
          to="/match/new"
        >
          + New Match
        </Link>

      </header>


      {/*
       * Backend loading status.
       */}
      {loading && (

        <p className="page-subtitle">
          Loading latest dashboard data...
        </p>

      )}


      {/*
       * If Render/RDS cannot be reached, keep the page
       * visible but tell the coach the latest data could
       * not be refreshed.
       */}
      {loadError && (

        <p
          className="empty-state"
          role="alert"
        >
          {loadError}
        </p>

      )}


      {/*
       * -------------------------------------------------
       * Dashboard summary
       * -------------------------------------------------
       */}

      <div className="dashboard-stat-grid">

        <StatTile
          label="Players"
          value={
            <div className="dashboard-gender-players">
              <span className="dashboard-gender-player-group" title={`${malePlayers} male players`}>
                {Array.from({ length: malePlayers }).map((_, index) => (
                  <span key={`male-${index}`} className="dashboard-gender-icon dashboard-gender-icon-male" aria-label="male player">
                    🩳
                  </span>
                ))}
              </span>

              <span className="dashboard-gender-player-group" title={`${femalePlayers} female players`}>
                {Array.from({ length: femalePlayers }).map((_, index) => (
                  <span key={`female-${index}`} className="dashboard-gender-icon dashboard-gender-icon-female" aria-label="female player">
                    👗
                  </span>
                ))}
              </span>
            </div>
          }
          to="/players"
          icon={
            PlayersIcon
          }
        />


        <StatTile
          label="Overall win rate"
          value={
            totalCompleted ===
            0

              ? "—"

              : `${overallWinRate}%`
          }
          progress={
            totalCompleted ===
            0

              ? 0

              : overallWinRate
          }
          icon={
            TrophyIcon
          }
        />


        <StatTile
          label="Upcoming matches"
          value={
            upcoming.length
          }
          to="/matches"
          icon={
            CalendarIcon
          }
        />

        <Card className="fun-stats-card">

          <div className="fun-stats-heading">
            <h3>
              🕺🏆 Fun stats
            </h3>

            <span>
              Best first serve rate
            </span>

          </div>

          {funServeLeader ? (
            <Link
              to={`/players/${funServeLeader.player.id}`}
              className="fun-stats-player"
            >
              {funServeLeader.player.photo ? (
                <img
                  className="fun-stats-photo"
                  src={funServeLeader.player.photo}
                  alt={fullName(funServeLeader.player)}
                />
              ) : (
                <span className="fun-stats-photo fun-stats-photo-fallback">
                  {initials(fullName(funServeLeader.player))}
                </span>
              )}

              <span className="fun-stats-copy">
                <strong>
                  {fullName(funServeLeader.player)}
                </strong>

                <span>
                  {funServeLeader.firstServePercentage}% first serves in
                </span>
              </span>
            </Link>
          ) : (
            <p className="empty-state">
              Record serve points to unlock fun stats.
            </p>
          )}

        </Card>

      </div>


      {/*
       * -------------------------------------------------
       * Top performers
       * -------------------------------------------------
       */}

      <Card>

        <h3 className="heading-icon">

          <TrophyIcon
            size={
              18
            }
          />

          Top performers

        </h3>


        {
          !loading &&
          topPerformers.length ===
            0 && (

            <p className="empty-state">
              Complete a match to see your top performing players here.
            </p>

          )
        }


        <ol className="performer-list">

          {
            topPerformers.map(
              (
                stats,
                index
              ) => {

                /*
                 * Find this player's nearest upcoming
                 * match.
                 */
                const upcomingMatches =
                  matches
                    .filter(
                      match =>
                        match.status ===
                          "upcoming" &&
                        (
                          match.playerAId ===
                            stats.player.id ||
                          (
                            match.playerBId &&
                            match.playerBId ===
                              stats.player.id
                          )
                        )
                    )
                    .sort(
                      (
                        first,
                        second
                      ) => {

                        const firstTime =
                          first.playedAt
                            ? new Date(
                                first.playedAt
                              ).getTime()
                            : Number.MAX_SAFE_INTEGER;


                        const secondTime =
                          second.playedAt
                            ? new Date(
                                second.playedAt
                              ).getTime()
                            : Number.MAX_SAFE_INTEGER;


                        return (
                          firstTime -
                          secondTime
                        );

                      }
                    );


                const nextMatch =
                  upcomingMatches[0];


                const nextOpponent =
                  nextMatch

                    ? nextMatch.playerAId ===
                        stats.player.id

                      ? teamBName(
                          nextMatch,
                          getPlayer
                        )

                      : teamAName(
                          nextMatch,
                          getPlayer
                        )

                    : "No upcoming match";


                const nextMatchDate =
                  nextMatch?.playedAt

                    ? new Date(
                        nextMatch.playedAt
                      ).toLocaleDateString(
                        undefined,
                        {
                          month:
                            "short",

                          day:
                            "numeric"
                        }
                      )

                    : "TBD";


                const displayName =
                  fullName(stats.player);

                const avatarInitials =
                  initials(displayName);

                return (

                  <li
                    key={
                      stats.player.id
                    }
                  >

                    <div className="performer-row">

                      <Link
                        to={
                          `/players/${
                            stats.player.id
                          }`
                        }
                        className="performer-profile-link"
                      >

                        <span className="performer-rank">
                          #{index + 1}
                        </span>


                        {stats.player.photo ? (
                          <img
                            className="performer-avatar"
                            src={stats.player.photo}
                            alt={displayName}
                          />
                        ) : (
                          <span className="performer-avatar performer-avatar-fallback">
                            {avatarInitials}
                          </span>
                        )}


                        <div className="performer-main">

                          <span className="performer-name">
                            {displayName}
                          </span>

                        </div>

                      </Link>


                      <div className="performer-side">

                        <div className="performer-win-rate">

                          <div className="performer-win-rate-header">

                            <span>
                              Win rate
                            </span>

                            <strong>
                              {
                                Math.round(
                                  stats.winRate *
                                  100
                                )
                              }
                              %
                            </strong>

                          </div>


                          <div
                            className="performer-win-rate-track"
                            aria-label={`${Math.round(stats.winRate * 100)} percent win rate`}
                          >

                            <div
                              className="performer-win-rate-fill"
                              style={{
                                width: `${Math.round(stats.winRate * 100)}%`,
                              }}
                            />

                          </div>


                          <div className="performer-win-rate-scale">

                            <span>
                              0%
                            </span>

                            <span>
                              100%
                            </span>

                          </div>

                        </div>


                        {nextMatch ? (
                          <Link
                            to="/matches"
                            className="performer-next-match-link"
                          >
                            Next match:{" "}
                            {nextOpponent}
                            {` • ${nextMatchDate}`}
                          </Link>
                        ) : (
                          <div className="performer-next-match">
                            Next match: No upcoming match
                          </div>
                        )}

                      </div>

                    </div>

                  </li>

                );

              }
            )
          }

        </ol>

      </Card>


      {/*
       * -------------------------------------------------
       * Recent results
       * -------------------------------------------------
       */}

      <Card>

        <h3 className="heading-icon">

          <MedalIcon
            size={
              18
            }
          />

          Recent results

        </h3>


        {
          !loading &&
          recentCompleted.length ===
            0 && (

            <p className="empty-state">
              Completed matches will show up here.
            </p>

          )
        }


        <div className="recent-match-grid">

          {
            recentCompleted.map(
              match => {

                const won =
                  match.state.winner ===
                  "A";


                return (

                  <Link
                    key={
                      match.id
                    }
                    to={
                      `/analytics/${
                        match.id
                      }`
                    }
                    className="recent-match-card"
                  >

                    <div className="recent-match-players">

                      <span className="recent-match-player">
                        {
                          teamAName(
                            match,
                            getPlayer
                          )
                        }
                      </span>


                      <span className="recent-match-vs">
                        vs
                      </span>


                      <span className="recent-match-opponent">
                        {
                          teamBName(
                            match,
                            getPlayer
                          )
                        }
                      </span>

                    </div>


                    <div className="recent-match-score">

                      {
                        formatMatchScore(
                          match.state
                        )
                      }

                    </div>


                    <span
                      className={
                        won
                          ? "tag tag-win recent-result-badge"
                          : "tag tag-loss recent-result-badge"
                      }
                      aria-label={
                        won
                          ? "Win"
                          : "Loss"
                      }
                    >

                      {
                        won
                          ? <TrophyIcon size={26} />
                          : "L"
                      }

                    </span>

                  </Link>

                );

              }
            )
          }

        </div>

      </Card>


    </div>

  );

}