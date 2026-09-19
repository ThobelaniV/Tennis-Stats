import {
  useEffect,
  useMemo,
  useState,
} from 'react'

import {
  Link,
  useNavigate,
} from 'react-router-dom'

import {
  useAuth,
} from '../../context/AuthContext'

import {
  useData,
} from '../../context/DataContext'

import {
  computePlayerStats,
} from '../../utils/playerStats'

import {
  computePointStats,
} from '../../utils/pointStats'

import {
  formatMatchScore,
} from '../../utils/tennisScoring'

import {
  fullName,
} from '../../utils/playerName'

import {
  getPlayers,
} from '../../services/playerService'

import {
  getMatches,
} from '../../services/matchService'

import {
  adaptBackendMatch,
  adaptBackendPlayer,
} from '../../utils/backendMatch'

import {
  FirstVisitTutorial,
} from '../../Components/common/FirstVisitTutorial'

import type {
  Match,
} from '../../types'

import './DashboardPage.css'


function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <circle
        cx="11"
        cy="11"
        r="7"
      />

      <path d="m20 20-3.8-3.8" />
    </svg>
  )
}


function BellIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </svg>
  )
}


function CalendarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="5"
        width="18"
        height="16"
        rx="2"
      />

      <path d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  )
}


function TrophyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 21h8" />
      <path d="M12 17v4" />
      <path d="M7 4h10v4a5 5 0 0 1-10 0V4Z" />
      <path d="M7 6H4v2a4 4 0 0 0 4 4" />
      <path d="M17 6h3v2a4 4 0 0 1-4 4" />
    </svg>
  )
}


function TargetIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
      />

      <circle
        cx="12"
        cy="12"
        r="5"
      />

      <circle
        cx="12"
        cy="12"
        r="1.5"
      />
    </svg>
  )
}


function BoltIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m13 2-8 12h7l-1 8 8-12h-7l1-8Z" />
    </svg>
  )
}


function UsersIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />

      <circle
        cx="9"
        cy="7"
        r="4"
      />

      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />

      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}


function ChartIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 19V9" />
      <path d="M10 19V5" />
      <path d="M16 19v-7" />
      <path d="M22 19V2" />
    </svg>
  )
}


function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  )
}


function TennisBall() {
  return (
    <div className="dashboard-tennis-ball">
      <span className="dashboard-ball-line dashboard-ball-line-left" />
      <span className="dashboard-ball-line dashboard-ball-line-right" />
    </div>
  )
}


function AceBalls({
  value,
}: {
  value: number
}) {
  const ballCount = Math.min(10, Math.ceil(value))
  const fullBalls = Math.floor(value)
  const partialWidth = Math.round((value - fullBalls) * 100)

  return (
    <div
      className="dashboard-ace-balls"
      aria-label={`Average aces: ${value.toFixed(1)}`}
    >
      {Array.from({ length: ballCount }, (_, index) => {
        const isPartial = index === fullBalls && partialWidth > 0

        return (
          <span
            className={`dashboard-ace-ball-wrap${isPartial ? ' dashboard-ace-ball-partial' : ''}`}
            style={isPartial ? { width: `${partialWidth}%` } : undefined}
            key={`ace-ball-${index}`}
            aria-hidden="true"
          >
            <span className="dashboard-ace-ball">
              <span className="dashboard-ace-ball-line dashboard-ace-ball-line-left" />
              <span className="dashboard-ace-ball-line dashboard-ace-ball-line-right" />
            </span>
          </span>
        )
      })}
    </div>
  )
}


function SetRackets({
  value,
}: {
  value: number
}) {
  const racketCount = Math.ceil(value / 10)

  return (
    <div
      className="dashboard-set-rackets"
      aria-label={`${value} sets won, represented by ${racketCount} racket${racketCount === 1 ? '' : 's'} at 10 sets each`}
    >
      {Array.from({ length: racketCount }, (_, index) => (
        <svg
          className="dashboard-set-racket"
          viewBox="0 0 48 68"
          role="img"
          aria-label="10 sets"
          key={`set-racket-${index}`}
        >
          <ellipse
            className="dashboard-racket-frame"
            cx="19"
            cy="19"
            rx="15"
            ry="17"
          />
          <ellipse
            className="dashboard-racket-string-bed"
            cx="19"
            cy="19"
            rx="11"
            ry="13"
          />
          <path className="dashboard-racket-strings" d="M10 12h18M7 19h24M10 26h18M13 8v22M19 5v28M25 8v22" />
          <text
            x="19"
            y="21"
            textAnchor="middle"
          >
            10
          </text>
          <path className="dashboard-racket-throat" d="M12 32 19 39 26 32" />
          <path className="dashboard-racket-shaft" d="M19 38 29 55" />
          <path className="dashboard-racket-grip" d="m27 54 5 9M30 53l5 9" />
        </svg>
      ))}
    </div>
  )
}


function getGreeting() {
  const hour =
    new Date().getHours()

  if (hour < 12) {
    return 'Good morning'
  }

  if (hour < 18) {
    return 'Good afternoon'
  }

  return 'Good evening'
}


function matchDate(
  match: Match
) {
  if (!match.playedAt) {
    return 'Date TBC'
  }

  const date =
    new Date(match.playedAt)

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return 'Date TBC'
  }

  return date.toLocaleDateString(
    undefined,
    {
      day: '2-digit',
      month: 'short',
    }
  )
}


function matchTime(
  match: Match
) {
  if (!match.playedAt) {
    return ''
  }

  const date =
    new Date(match.playedAt)

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return ''
  }

  return date.toLocaleTimeString(
    undefined,
    {
      hour: '2-digit',
      minute: '2-digit',
    }
  )
}


function percentage(
  value: number
) {
  return Math.max(
    0,
    Math.min(
      100,
      Math.round(value)
    )
  )
}


function MetricBar({
  value,
  max,
  accent,
  label,
}: {
  value: number
  max: number
  accent: string
  label: string
}) {
  const progress =
    max > 0
      ? percentage((value / max) * 100)
      : 0

  return (
    <div
      className="dashboard-metric-bar"
      aria-label={`${label}: ${value}`}
    >
      <span
        style={{
          width: `${progress}%`,
          background: accent,
        }}
      />
    </div>
  )
}


function PlayerTally({
  value,
}: {
  value: number
}) {
  const groups = Math.floor(value / 5)
  const remainder = value % 5

  return (
    <div
      className="dashboard-player-tally"
      aria-label={`Total players: ${value}`}
    >
      <span className="dashboard-player-tally-groups" aria-hidden="true">
        {Array.from({ length: groups }, (_, groupIndex) => (
          <span
            className="dashboard-player-tally-group"
            key={`group-${groupIndex}`}
          >
            {Array.from({ length: 5 }, (_, markIndex) => (
              <span
                className={`dashboard-player-tally-mark${markIndex === 4 ? ' dashboard-player-tally-mark-total' : ''}`}
                key={`mark-${markIndex}`}
              />
            ))}
          </span>
        ))}

        {remainder > 0 && (
          <span className="dashboard-player-tally-group">
            {Array.from({ length: remainder }, (_, markIndex) => (
              <span
                className="dashboard-player-tally-mark"
                key={`remainder-${markIndex}`}
              />
            ))}
          </span>
        )}
      </span>
    </div>
  )
}


function CircularStat({
  value,
  label,
  accent,
}: {
  value: number
  label: string
  accent: string
}) {
  const safeValue =
    percentage(value)

  return (
    <div className="dashboard-bar-stat">
      <div className="dashboard-bar-stat-heading">
        <span>
          {label}
        </span>

        <strong>
          {safeValue}%
        </strong>
      </div>

      <MetricBar
        value={safeValue}
        max={100}
        accent={accent}
        label={label}
      />
    </div>
  )
}


export function DashboardPage() {
  const navigate =
    useNavigate()

  const {
    user,
  } = useAuth()

  const {
    players,
    matches,
    getPlayer,
    upsertPlayer,
    upsertMatch,
  } = useData()

  const [
    loading,
    setLoading,
  ] = useState(true)

  const [
    loadError,
    setLoadError,
  ] = useState<string | null>(
    null
  )

  const [
    search,
    setSearch,
  ] = useState('')

  const [
    notificationsOpen,
    setNotificationsOpen,
  ] = useState(false)


  useEffect(() => {
    let cancelled =
      false

    const loadDashboard =
      async () => {
        setLoading(true)
        setLoadError(null)

        try {
          const [
            backendPlayers,
            backendMatches,
          ] =
            await Promise.all([
              getPlayers(),
              getMatches(),
            ])

          if (cancelled) {
            return
          }

          backendPlayers.forEach(
            backendPlayer => {
              upsertPlayer(
                adaptBackendPlayer(
                  backendPlayer
                )
              )
            }
          )

          backendMatches.forEach(
            backendMatch => {
              upsertMatch(
                adaptBackendMatch(
                  backendMatch
                )
              )
            }
          )
        } catch (error) {
          console.error(
            'Failed to load dashboard:',
            error
          )

          if (!cancelled) {
            setLoadError(
              'Could not load the latest dashboard data.'
            )
          }
        } finally {
          if (!cancelled) {
            setLoading(false)
          }
        }
      }

    loadDashboard()

    return () => {
      cancelled = true
    }
  }, [
    upsertPlayer,
    upsertMatch,
  ])


  const completedMatches =
    useMemo(
      () =>
        matches.filter(
          match =>
            match.status ===
            'completed'
        ),
      [matches]
    )


  const upcomingMatches =
    useMemo(
      () =>
        matches
          .filter(
            match =>
              match.status ===
              'upcoming'
          )
          .slice()
          .sort(
            (
              first,
              second
            ) =>
              new Date(
                first.playedAt
              ).getTime() -
              new Date(
                second.playedAt
              ).getTime()
          ),
      [matches]
    )


  const recentMatches =
    useMemo(
      () =>
        completedMatches
          .slice()
          .sort(
            (
              first,
              second
            ) =>
              new Date(
                second.playedAt
              ).getTime() -
              new Date(
                first.playedAt
              ).getTime()
          )
          .slice(0, 4),
      [completedMatches]
    )


  const playerStats =
    useMemo(
      () =>
        computePlayerStats(
          players,
          matches
        ),
      [
        players,
        matches,
      ]
    )


  const totalWins =
    playerStats.reduce(
      (
        sum,
        stats
      ) =>
        sum +
        stats.wins,
      0
    )


  const overallWinRate =
    completedMatches.length > 0
      ? Math.round(
          (
            totalWins /
            completedMatches.length
          ) *
            100
        )
      : 0


  const setsWon =
    useMemo(
      () =>
        completedMatches.reduce(
          (
            total,
            match
          ) =>
            total +
            match.state.sets.filter(
              set =>
                set.a >
                set.b
            ).length,
          0
        ),
      [completedMatches]
    )


  const allPoints =
    useMemo(
      () =>
        matches.flatMap(
          match =>
            match.pointLog ??
            []
        ),
      [matches]
    )


  const pointStats =
    useMemo(
      () =>
        computePointStats(
          allPoints
        ),
      [allPoints]
    )


  const totalAces =
    pointStats.aces


  const averageAces =
    completedMatches.length > 0
      ? (
          totalAces /
          completedMatches.length
        ).toFixed(1)
      : '0.0'

  const averageAcesValue =
    Number(averageAces)


  const firstServe =
    pointStats.firstServePercentage


  const firstServeWon =
    pointStats.firstServePointsWonPercentage


  const secondServeWon =
    pointStats.secondServePointsWonPercentage


  const rallyWon =
    pointStats.rallyWinPercentage


  const surfaceStats =
    useMemo(
      () => {
        const surfaces = [
          'Hard',
          'Clay',
          'Grass',
        ] as const

        return surfaces.map(
          surface => {
            const surfaceMatches =
              completedMatches.filter(
                match =>
                  match.surface ===
                  surface
              )

            const wins =
              surfaceMatches.filter(
                match =>
                  match.state
                    .winner === 'A'
              ).length

            const winRate =
              surfaceMatches.length >
              0
                ? Math.round(
                    (
                      wins /
                      surfaceMatches.length
                    ) *
                      100
                  )
                : 0

            return {
              surface,
              wins,
              total:
                surfaceMatches.length,
              winRate,
            }
          }
        )
      },
      [completedMatches]
    )


  const trendData =
    useMemo(
      () => {
        const ordered =
          completedMatches
            .slice()
            .sort(
              (
                first,
                second
              ) =>
                new Date(
                  first.playedAt
                ).getTime() -
                new Date(
                  second.playedAt
                ).getTime()
            )
            .slice(-6)

        let wins = 0

        return ordered.map(
          (
            match,
            index
          ) => {
            if (
              match.state
                .winner === 'A'
            ) {
              wins += 1
            }

            return {
              label:
                new Date(
                  match.playedAt
                ).toLocaleDateString(
                  undefined,
                  {
                    month:
                      'short',
                  }
                ),
              value:
                Math.round(
                  (
                    wins /
                    (index + 1)
                  ) *
                    100
                ),
            }
          }
        )
      },
      [completedMatches]
    )


  const chartPoints =
    useMemo(
      () => {
        if (
          trendData.length ===
          0
        ) {
          return [
            {
              x: 10,
              y: 76,
              value: 0,
            },
            {
              x: 90,
              y: 76,
              value: 0,
            },
          ]
        }

        return trendData.map(
          (
            item,
            index
          ) => {
            const x =
              trendData.length ===
              1
                ? 50
                : 8 +
                  (
                    index /
                    (
                      trendData.length -
                      1
                    )
                  ) *
                    84

            const y =
              82 -
              item.value *
                0.66

            return {
              x,
              y,
              value:
                item.value,
            }
          }
        )
      },
      [trendData]
    )


  const chartPolyline =
    chartPoints
      .map(
        point =>
          `${point.x},${point.y}`
      )
      .join(' ')


  const nextMatch =
    upcomingMatches[0]


  const firstName =
    user?.name
      ?.trim()
      .split(/\s+/)[0] ||
    'Coach'


  const initials =
    user?.name
      ? user.name
          .split(/\s+/)
          .map(
            part =>
              part[0]
          )
          .join('')
          .slice(0, 2)
          .toUpperCase()
      : 'MP'


  const filteredPlayers =
    useMemo(
      () => {
        const query =
          search
            .trim()
            .toLowerCase()

        if (!query) {
          return []
        }

        return players
          .filter(
            player =>
              fullName(player)
                .toLowerCase()
                .includes(query)
          )
          .slice(0, 5)
      },
      [
        search,
        players,
      ]
    )


  const notifications =
    upcomingMatches.slice(
      0,
      3
    )


  return (
    <main className="mp-dashboard">
      <header className="mp-dashboard-topbar">
        <div className="mp-dashboard-search-wrap">
          <div className="mp-dashboard-search">
            <SearchIcon />

            <input
              type="search"
              value={search}
              onChange={event =>
                setSearch(
                  event.target.value
                )
              }
              placeholder="Search players, matches..."
              aria-label="Search MatchPoint"
            />

            <kbd>
              ⌘ K
            </kbd>
          </div>

          {search.trim() &&
            (
              <div className="mp-search-results">
                {filteredPlayers.length >
                0 ? (
                  filteredPlayers.map(
                    player => (
                      <button
                        type="button"
                        key={
                          player.id
                        }
                        onClick={() => {
                          setSearch('')
                          navigate(
                            `/players/${player.id}`
                          )
                        }}
                      >
                        <span className="mp-search-avatar">
                          {player.photo ? (
                            <img
                              src={
                                player.photo
                              }
                              alt=""
                            />
                          ) : (
                            fullName(
                              player
                            )
                              .slice(
                                0,
                                1
                              )
                              .toUpperCase()
                          )}
                        </span>

                        <span>
                          <strong>
                            {fullName(
                              player
                            )}
                          </strong>

                          <small>
                            Player
                          </small>
                        </span>
                      </button>
                    )
                  )
                ) : (
                  <p>
                    No players
                    found.
                  </p>
                )}
              </div>
            )}
        </div>


        <div className="mp-topbar-actions">
          <div className="mp-dashboard-notifications">
            <button
              type="button"
              className="mp-topbar-icon-button"
              aria-label="Notifications"
              onClick={() =>
                setNotificationsOpen(
                  open =>
                    !open
                )
              }
            >
              <BellIcon />

              {notifications.length >
                0 && (
                <span className="mp-notification-dot" />
              )}
            </button>

            {notificationsOpen && (
              <div className="mp-notification-menu">
                <div className="mp-notification-menu-header">
                  <strong>
                    Upcoming
                  </strong>

                  <span>
                    {
                      notifications.length
                    }
                  </span>
                </div>

                {notifications.length >
                0 ? (
                  notifications.map(
                    match => (
                      <Link
                        key={
                          match.id
                        }
                        to={`/matches/${match.id}`}
                        onClick={() =>
                          setNotificationsOpen(
                            false
                          )
                        }
                      >
                        <strong>
                          vs{' '}
                          {
                            match.playerBName
                          }
                        </strong>

                        <span>
                          {matchDate(
                            match
                          )}
                          {' · '}
                          {matchTime(
                            match
                          )}
                        </span>
                      </Link>
                    )
                  )
                ) : (
                  <p>
                    No upcoming
                    matches.
                  </p>
                )}
              </div>
            )}
          </div>


          <button
            type="button"
            className="mp-topbar-profile"
          >
            <span className="mp-topbar-avatar">
              {user?.avatar ? (
                <img
                  src={
                    user.avatar
                  }
                  alt=""
                />
              ) : (
                initials
              )}
            </span>

            <span className="mp-topbar-profile-copy">
              <strong>
                {user?.name ||
                  'MatchPoint Coach'}
              </strong>

              <small>
                Coach
              </small>
            </span>

            <span className="mp-profile-arrow">
              ▾
            </span>
          </button>
        </div>
      </header>


      <FirstVisitTutorial
        pageKey="dashboard"
        title="Your coaching command centre"
        description="Quick stats, recent results, your win-rate trend, key serve and rally numbers, and court surface performance -- all in one glance, with quick actions to add a match, add a player, or jump into analytics."
        screenshot="/tutorial/dashboard.png"
      />


      <div className="mp-dashboard-content">
        {loadError && (
          <div className="mp-dashboard-error">
            {loadError}
          </div>
        )}


        <section className="mp-dashboard-hero-grid">
          <div className="mp-dashboard-hero">
            <div className="mp-hero-copy">
              <p>
                {getGreeting()},
              </p>

              <h1>
                {firstName}
              </h1>

              <span>
                Ready to make
                today count?
              </span>

              <Link
                to="/analytics"
                className="mp-hero-link"
              >
                VIEW TODAY'S
                INSIGHTS
                <ArrowIcon />
              </Link>
            </div>

            <div className="mp-hero-court">
              <div className="mp-court-glow" />
              <div className="mp-court-line mp-court-line-one" />
              <div className="mp-court-line mp-court-line-two" />
              <div className="mp-court-line mp-court-line-three" />
              <div className="mp-court-line mp-court-line-four" />

              <div className="mp-hero-ball-shadow" />

              <TennisBall />
            </div>
          </div>


          <div className="mp-daily-quote">
            <div className="mp-quote-header">
              <span>
                “
              </span>

              <strong>
                DAILY QUOTE
              </strong>
            </div>

            <blockquote>
              Success is a
              journey, not a
              destination. The
              doing is often more
              important than the
              outcome.
            </blockquote>

            <p>
              — Arthur Ashe
            </p>
          </div>
        </section>


        <section className="mp-kpi-grid">
          <article className="mp-kpi-card mp-kpi-blue">
            <div className="mp-kpi-icon">
              <UsersIcon />
            </div>

            <div>
              <span>
                TOTAL PLAYERS
              </span>

              <strong>
                {players.length}
              </strong>

              <PlayerTally value={players.length} />

              <small>
                Registered players
              </small>
            </div>
          </article>


          <article className="mp-kpi-card mp-kpi-green">
            <div className="mp-kpi-icon">
              <TrophyIcon />
            </div>

            <div>
              <span>
                WIN RATE
              </span>

              <div className="dashboard-win-rate-display">
                <MetricBar
                  value={overallWinRate}
                  max={100}
                  accent="var(--dashboard-green)"
                  label="Win rate"
                />

                <strong className="dashboard-win-rate-percent">
                  {overallWinRate}%
                </strong>
              </div>

              <small>
                {totalWins}{' '}
                match wins
              </small>
            </div>
          </article>


          <article className="mp-kpi-card mp-kpi-purple">
            <div className="mp-kpi-icon">
              <TargetIcon />
            </div>

            <div>
              <span>
                SETS WON
              </span>

              <strong>
                {setsWon}
              </strong>

              <SetRackets value={setsWon} />

              <small>
                Across completed
                matches
              </small>
            </div>
          </article>


          <article className="mp-kpi-card mp-kpi-yellow">
            <div className="mp-kpi-icon">
              <BoltIcon />
            </div>

            <div>
              <span>
                AVG. ACES
              </span>

              <strong>
                {averageAces}
              </strong>

              <AceBalls value={averageAcesValue} />

              <small>
                {totalAces}{' '}
                total aces
              </small>
            </div>
          </article>
        </section>


        <section className="mp-dashboard-main-grid">
          <article className="mp-dashboard-panel mp-recent-panel">
            <div className="mp-panel-heading">
              <div>
                <h2>
                  Recent Matches
                </h2>

                <p>
                  Your latest
                  results
                </p>
              </div>

              <Link to="/matches">
                View all
                <ArrowIcon />
              </Link>
            </div>

            <div className="mp-recent-list">
              {recentMatches.length >
              0 ? (
                recentMatches.map(
                  match => {
                    const player =
                      getPlayer(
                        match.playerAId
                      )

                    const won =
                      match.state
                        .winner ===
                      'A'

                    return (
                      <Link
                        key={
                          match.id
                        }
                        to={`/matches/${match.id}`}
                        className="mp-recent-match"
                      >
                        <div className="mp-recent-player">
                          <span className="mp-recent-avatar">
                            {player?.photo ? (
                              <img
                                src={
                                  player.photo
                                }
                                alt=""
                              />
                            ) : (
                              fullName(
                                player
                              )
                                .slice(
                                  0,
                                  1
                                )
                                .toUpperCase()
                            )}
                          </span>

                          <div>
                            <strong>
                              {fullName(
                                player
                              )}
                            </strong>

                            <small>
                              vs{' '}
                              {
                                match.playerBName
                              }
                            </small>
                          </div>
                        </div>

                        <span className="mp-match-date">
                          {matchDate(
                            match
                          )}
                        </span>

                        <span
                          className={
                            won
                              ? 'mp-result-badge mp-result-win'
                              : 'mp-result-badge mp-result-loss'
                          }
                        >
                          {won
                            ? 'W'
                            : 'L'}
                        </span>

                        <strong className="mp-match-score">
                          {formatMatchScore(
                            match.state
                          )}
                        </strong>
                      </Link>
                    )
                  }
                )
              ) : (
                <div className="mp-empty-dashboard-state">
                  <TrophyIcon />

                  <strong>
                    No completed
                    matches yet
                  </strong>

                  <span>
                    Your latest
                    results will
                    appear here.
                  </span>
                </div>
              )}
            </div>
          </article>


          <article className="mp-dashboard-panel mp-trend-panel">
            <div className="mp-panel-heading">
              <div>
                <h2>
                  Win Rate Trend
                </h2>

                <p>
                  Recent performance
                </p>
              </div>

              <Link to="/analytics">
                Details
                <ArrowIcon />
              </Link>
            </div>

            <div className="mp-trend-summary">
              <div className="dashboard-win-rate-display">
                <strong>
                  {overallWinRate}%
                </strong>
              </div>

              <span>
                CURRENT WIN RATE
              </span>
            </div>

            <div className="mp-trend-chart">
              <div className="mp-chart-grid">
                <span className="mp-grid-line mp-grid-25" />
                <span className="mp-grid-line mp-grid-50" />
                <span className="mp-grid-line mp-grid-75" />
              </div>

              <svg
                viewBox="0 0 100 90"
                preserveAspectRatio="none"
                aria-label="Win rate trend"
              >
                <defs>
                  <linearGradient
                    id="dashboardTrendFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#3cf277"
                      stopOpacity="0.28"
                    />

                    <stop
                      offset="100%"
                      stopColor="#3cf277"
                      stopOpacity="0"
                    />
                  </linearGradient>
                </defs>

                <polygon
                  points={`8,84 ${chartPolyline} 92,84`}
                  fill="url(#dashboardTrendFill)"
                />

                <polyline
                  points={
                    chartPolyline
                  }
                  fill="none"
                  stroke="#42f579"
                  strokeWidth="1.6"
                  vectorEffect="non-scaling-stroke"
                />

                {chartPoints.map(
                  (
                    point,
                    index
                  ) => (
                    <circle
                      key={
                        index
                      }
                      cx={
                        point.x
                      }
                      cy={
                        point.y
                      }
                      r="1.7"
                      fill="#071521"
                      stroke="#42f579"
                      strokeWidth="1"
                      vectorEffect="non-scaling-stroke"
                    />
                  )
                )}
              </svg>

              <div className="mp-chart-labels">
                {trendData.length >
                0 ? (
                  trendData.map(
                    (
                      item,
                      index
                    ) => (
                      <span
                        key={`${item.label}-${index}`}
                      >
                        {
                          item.label
                        }
                      </span>
                    )
                  )
                ) : (
                  <>
                    <span>
                      —
                    </span>
                    <span>
                      —
                    </span>
                  </>
                )}
              </div>
            </div>
          </article>


          <article className="mp-dashboard-panel mp-upcoming-panel">
            <div className="mp-panel-heading">
              <div>
                <h2>
                  Upcoming Match
                </h2>

                <p>
                  Next on your
                  schedule
                </p>
              </div>

              <CalendarIcon />
            </div>

            {nextMatch ? (
              <>
                <div className="mp-upcoming-date">
                  <span>
                    {new Date(
                      nextMatch.playedAt
                    )
                      .toLocaleDateString(
                        undefined,
                        {
                          month:
                            'short',
                        }
                      )
                      .toUpperCase()}
                  </span>

                  <strong>
                    {new Date(
                      nextMatch.playedAt
                    ).getDate()}
                  </strong>
                </div>

                <div className="mp-upcoming-matchup">
                  <strong>
                    {fullName(
                      getPlayer(
                        nextMatch.playerAId
                      )
                    )}
                  </strong>

                  <span>
                    VS
                  </span>

                  <strong>
                    {
                      nextMatch.playerBName
                    }
                  </strong>
                </div>

                <div className="mp-upcoming-meta">
                  <span>
                    <CalendarIcon />

                    {matchTime(
                      nextMatch
                    ) ||
                      'Time TBC'}
                  </span>

                  <span>
                    ◉{' '}
                    {nextMatch.surface}
                  </span>
                </div>

                <Link
                  to={`/matches/${nextMatch.id}`}
                  className="mp-upcoming-button"
                >
                  View Match
                </Link>
              </>
            ) : (
              <div className="mp-empty-upcoming">
                <CalendarIcon />

                <strong>
                  Nothing scheduled
                </strong>

                <p>
                  Create your next
                  match when you're
                  ready.
                </p>

                <Link to="/match/new">
                  + New Match
                </Link>
              </div>
            )}
          </article>
        </section>


        <section className="mp-dashboard-secondary-grid">
          <article className="mp-dashboard-panel mp-key-stats-panel">
            <div className="mp-panel-heading">
              <div>
                <h2>
                  Key Statistics
                </h2>

                <p>
                  Across recorded
                  points
                </p>
              </div>

              <Link to="/analytics">
                View analytics
                <ArrowIcon />
              </Link>
            </div>

            <div className="mp-circle-grid">
              <CircularStat
                value={
                  firstServe
                }
                label="1st Serve"
                accent="#42f579"
              />

              <CircularStat
                value={
                  firstServeWon
                }
                label="1st Serve Won"
                accent="#42a5ff"
              />

              <CircularStat
                value={
                  secondServeWon
                }
                label="2nd Serve Won"
                accent="#b468ff"
              />

              <CircularStat
                value={
                  rallyWon
                }
                label="Rally Won"
                accent="#ffcf48"
              />
            </div>
          </article>


          <article className="mp-dashboard-panel mp-surface-panel">
            <div className="mp-panel-heading">
              <div>
                <h2>
                  Court Surface
                  Performance
                </h2>

                <p>
                  Win rate by
                  surface
                </p>
              </div>
            </div>

            <div className="mp-surface-list">
              {surfaceStats.map(
                item => (
                  <div
                    key={
                      item.surface
                    }
                    className="mp-surface-row"
                  >
                    <div className="mp-surface-copy">
                      <span
                        className={`mp-surface-dot mp-surface-${item.surface.toLowerCase()}`}
                      />

                      <strong>
                        {
                          item.surface
                        }
                      </strong>
                    </div>

                    <div className="mp-surface-track">
                      <span
                        style={{
                          width:
                            `${item.winRate}%`,
                        }}
                      />
                    </div>

                    <strong className="mp-surface-percent">
                      {
                        item.winRate
                      }
                      %
                    </strong>

                    <small>
                      {item.wins}/
                      {item.total}
                    </small>
                  </div>
                )
              )}
            </div>
          </article>


          <article className="mp-dashboard-panel mp-actions-panel">
            <div className="mp-panel-heading">
              <div>
                <h2>
                  Quick Actions
                </h2>

                <p>
                  Jump right in
                </p>
              </div>
            </div>

            <div className="mp-action-grid">
              <Link
                to="/match/new"
                className="mp-action-card mp-action-green"
              >
                <span className="mp-action-icon">
                  <CalendarIcon />
                </span>

                <strong>
                  Add Match
                </strong>

                <small>
                  Schedule a new
                  match
                </small>
              </Link>

              <Link
                to="/players"
                className="mp-action-card mp-action-blue"
              >
                <span className="mp-action-icon">
                  <UsersIcon />
                </span>

                <strong>
                  Players
                </strong>

                <small>
                  Manage your
                  roster
                </small>
              </Link>

              <Link
                to="/analytics"
                className="mp-action-card mp-action-purple"
              >
                <span className="mp-action-icon">
                  <ChartIcon />
                </span>

                <strong>
                  Analytics
                </strong>

                <small>
                  View performance
                </small>
              </Link>

              <Link
                to="/matches"
                className="mp-action-card mp-action-orange"
              >
                <span className="mp-action-icon">
                  <TargetIcon />
                </span>

                <strong>
                  Matches
                </strong>

                <small>
                  Review match
                  history
                </small>
              </Link>
            </div>
          </article>
        </section>


        <section className="mp-focus-banner">
          <div className="mp-focus-icon">
            <TargetIcon />
          </div>

          <div className="mp-focus-copy">
            <span>
              FOCUS FOR THE WEEK
            </span>

            <strong>
              Consistency Over
              Intensity
            </strong>

            <p>
              Small improvements
              every day lead to
              big results.
            </p>
          </div>

          <div className="mp-focus-quote">
            <span>
              “
            </span>

            <p>
              You don't have to be
              great to start, but
              you have to start to
              be great.
            </p>

            <small>
              — Zig Ziglar
            </small>
          </div>
        </section>


        {loading && (
          <div className="mp-dashboard-loading">
            Updating MatchPoint
            data...
          </div>
        )}
      </div>
    </main>
  )
}