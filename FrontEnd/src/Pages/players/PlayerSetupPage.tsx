import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'

import {
  Link,
  useNavigate,
} from 'react-router-dom'

import {
  createPlayer,
  deletePlayer,
  getPlayers,
  updatePlayer,
  type Player,
} from '../../services/playerService'

import {
  deleteMatch,
  getMatches,
} from '../../services/matchService'

import {
  deletePoint,
  getMatchPoints,
} from '../../services/pointService'

import {
  fileToResizedDataUrl,
} from '../../utils/imageResize'

import {
  useData,
} from '../../context/DataContext'

import {
  adaptBackendPlayer,
} from '../../utils/backendMatch'

import {
  computePointStats,
} from '../../utils/pointStats'

import { GenderIcon } from '../../Components/common/GenderIcon'
import { HandednessIcon } from '../../Components/common/HandednessIcon'
import { FirstVisitTutorial } from '../../Components/common/FirstVisitTutorial'

import {
  formatMatchScore,
} from '../../utils/tennisScoring'

import './PlayerSetupPage.css'


const emptyForm = {
  name: '',
  surname: '',
  age: '',
  handedness: '',
  sex: '',
  height: '',
  photo: '',
}


type ViewMode =
  | 'grid'
  | 'list'


type PlayerTab =
  | 'overview'
  | 'statistics'
  | 'matches'
  | 'notes'


type SortOption =
  | 'name'
  | 'matches'
  | 'winRate'
  | 'sets'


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
  const progress = max > 0
    ? Math.max(0, Math.min(100, (value / max) * 100))
    : 0

  return (
    <div
      className="players-metric-bar"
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
      className="players-tally"
      aria-label={`Total players: ${value}`}
    >
      {Array.from({ length: groups }, (_, groupIndex) => (
        <span
          className="players-tally-group"
          key={`group-${groupIndex}`}
          aria-hidden="true"
        >
          {Array.from({ length: 5 }, (_, markIndex) => (
            <span
              className={`players-tally-mark${markIndex === 4 ? ' players-tally-mark-total' : ''}`}
              key={`mark-${markIndex}`}
            />
          ))}
        </span>
      ))}

      {remainder > 0 && (
        <span className="players-tally-group" aria-hidden="true">
          {Array.from({ length: remainder }, (_, markIndex) => (
            <span
              className="players-tally-mark"
              key={`remainder-${markIndex}`}
            />
          ))}
        </span>
      )}
    </div>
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
      <path d="M4 19V11" />
      <path d="M10 19V5" />
      <path d="M16 19V8" />
      <path d="M22 19V2" />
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


function TrendIcon() {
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
      <path d="M3 17l6-6 4 4 8-9" />
      <path d="M15 6h6v6" />
    </svg>
  )
}


function EditIcon() {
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
      <path d="M12 20H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />

      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L12 14l-4 1 1-4 7.5-7.5Z" />
    </svg>
  )
}


function GridIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <rect x="4" y="4" width="6" height="6" />
      <rect x="14" y="4" width="6" height="6" />
      <rect x="4" y="14" width="6" height="6" />
      <rect x="14" y="14" width="6" height="6" />
    </svg>
  )
}


function ListIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M8 6h13" />
      <path d="M8 12h13" />
      <path d="M8 18h13" />

      <path d="M3 6h.01" />
      <path d="M3 12h.01" />
      <path d="M3 18h.01" />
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


function TrashIcon() {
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
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v5" />
      <path d="M14 11v5" />
    </svg>
  )
}


function TennisBall() {
  return (
    <div className="players-tennis-ball">
      <span />
      <span />
    </div>
  )
}


function playerName(
  player: Player
) {
  return `${player.first_name} ${player.last_name}`
}


function formatDate(
  value: string
) {
  const date =
    new Date(value)

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return '—'
  }

  return date.toLocaleDateString(
    undefined,
    {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }
  )
}


export function PlayerSetupPage() {
  const navigate =
    useNavigate()

  const {
    removePlayer,
    upsertPlayer,
    matches,
  } = useData()

  const [
    players,
    setPlayers,
  ] = useState<Player[]>([])

  const [
    form,
    setForm,
  ] = useState(emptyForm)

  const [
    loading,
    setLoading,
  ] = useState(true)

  const [
    submitting,
    setSubmitting,
  ] = useState(false)

  const [
    deletingId,
    setDeletingId,
  ] = useState<
    number | null
  >(null)

  const [
    error,
    setError,
  ] = useState('')

  const [
    selectedPlayerId,
    setSelectedPlayerId,
  ] = useState<
    number | null
  >(null)

  const [
    viewMode,
    setViewMode,
  ] =
    useState<ViewMode>(
      'grid'
    )

  const [
    sortBy,
    setSortBy,
  ] =
    useState<SortOption>(
      'name'
    )

  const [
    selectedTab,
    setSelectedTab,
  ] =
    useState<PlayerTab>(
      'overview'
    )

  const [
    modalOpen,
    setModalOpen,
  ] = useState(false)

  const [
    editingPlayer,
    setEditingPlayer,
  ] =
    useState<Player | null>(
      null
    )


  const loadPlayers =
    async () => {
      try {
        setError('')

        const data =
          await getPlayers()

        setPlayers(data)

        data.forEach(
          player => {
            upsertPlayer(
              adaptBackendPlayer(
                player
              )
            )
          }
        )

        setSelectedPlayerId(
          current => {
            if (
              current &&
              data.some(
                player =>
                  player.id ===
                  current
              )
            ) {
              return current
            }

            return (
              data[0]?.id ??
              null
            )
          }
        )
      } catch (err) {
        console.error(err)

        setError(
          'Could not load players from the server.'
        )
      } finally {
        setLoading(false)
      }
    }


  useEffect(() => {
    loadPlayers()
  }, [])


  const updateField =
    (
      field:
        keyof typeof emptyForm
    ) =>
    (
      event: ChangeEvent<
        | HTMLInputElement
        | HTMLSelectElement
      >
    ) => {
      setForm(
        previous => ({
          ...previous,
          [field]:
            event.target.value,
        })
      )
    }


  const handlePhotoChange =
    async (
      event: ChangeEvent<HTMLInputElement>
    ) => {
      const file =
        event.target.files?.[0]

      if (!file) {
        return
      }

      try {
        const dataUrl =
          await fileToResizedDataUrl(
            file
          )

        setForm(
          previous => ({
            ...previous,
            photo: dataUrl,
          })
        )
      } catch (err) {
        console.error(err)

        setError(
          'Could not read that image.'
        )
      }
    }


  const openAddModal = () => {
    setEditingPlayer(null)
    setForm(emptyForm)
    setError('')
    setModalOpen(true)
  }


  const openEditModal = (
    player: Player
  ) => {
    setEditingPlayer(
      player
    )

    setForm({
      name:
        player.first_name,
      surname:
        player.last_name,
      age:
        String(player.age),
      handedness:
        player.handedness ??
        '',
      sex:
        player.sex ?? '',
      height:
        player.height
          ? String(
              player.height
            )
          : '',
      photo:
        player.photo ?? '',
    })

    setError('')
    setModalOpen(true)
  }


  const closeModal = () => {
    if (submitting) {
      return
    }

    setModalOpen(false)
    setEditingPlayer(null)
    setForm(emptyForm)
    setError('')
  }


  const handleSubmit =
    async (
      event: FormEvent
    ) => {
      event.preventDefault()

      const firstName =
        form.name.trim()

      const lastName =
        form.surname.trim()

      if (
        !firstName ||
        !lastName ||
        !form.age
      ) {
        setError(
          'Name, surname and age are required.'
        )

        return
      }

      const age =
        Number(form.age)

      const height =
        form.height
          ? Number(
              form.height
            )
          : null

      if (
        Number.isNaN(age) ||
        age <= 0
      ) {
        setError(
          'Please enter a valid age.'
        )

        return
      }

      if (
        height !== null &&
        (
          Number.isNaN(
            height
          ) ||
          height <= 0
        )
      ) {
        setError(
          'Please enter a valid height.'
        )

        return
      }

      try {
        setSubmitting(true)
        setError('')

        const payload = {
          first_name:
            firstName,

          last_name:
            lastName,

          age,

          handedness:
            form.handedness
              .trim() ||
            null,

          sex:
            form.sex
              .trim() ||
            null,

          height,

          photo:
            form.photo
              .trim() ||
            null,
        }

        let savedPlayer:
          Player

        if (
          editingPlayer
        ) {
          savedPlayer =
            await updatePlayer(
              editingPlayer.id,
              payload
            )
        } else {
          savedPlayer =
            await createPlayer(
              payload
            )
        }

        upsertPlayer(
          adaptBackendPlayer(
            savedPlayer
          )
        )

        setSelectedPlayerId(
          savedPlayer.id
        )

        setForm(emptyForm)
        setModalOpen(false)
        setEditingPlayer(null)

        await loadPlayers()
      } catch (err) {
        console.error(err)

        setError(
          editingPlayer
            ? 'Could not update player.'
            : 'Could not create player.'
        )
      } finally {
        setSubmitting(false)
      }
    }


  const playerMatches = (
    playerId: number
  ) =>
    matches.filter(
      match =>
        match.playerAId ===
          String(
            playerId
          ) ||
        match.playerBId ===
          String(
            playerId
          )
    )


  const completedPlayerMatches =
    (
      playerId: number
    ) =>
      playerMatches(
        playerId
      ).filter(
        match =>
          match.status ===
          'completed'
      )


  const playerWonMatch = (
    playerId: number,
    match:
      (typeof matches)[number]
  ) => {
    const side =
      match.playerAId ===
      String(playerId)
        ? 'A'
        : 'B'

    return (
      match.state.winner ===
      side
    )
  }


  const getPlayerStats = (
    playerId: number
  ) => {
    const all =
      playerMatches(
        playerId
      )

    const completed =
      completedPlayerMatches(
        playerId
      )

    const wins =
      completed.filter(
        match =>
          playerWonMatch(
            playerId,
            match
          )
      ).length

    const winRate =
      completed.length
        ? Math.round(
            (
              wins /
              completed.length
            ) *
              100
          )
        : 0

    const setsWon =
      completed.reduce(
        (
          total,
          match
        ) => {
          const side =
            match.playerAId ===
            String(playerId)
              ? 'A'
              : 'B'

          return (
            total +
            match.state.sets.filter(
              set =>
                side === 'A'
                  ? set.a >
                    set.b
                  : set.b >
                    set.a
            ).length
          )
        },
        0
      )

    const points =
      all.flatMap(
        match =>
          match.pointLog ??
          []
      )

    const pointStats =
      computePointStats(
        points
      )

    const aces =
      all.reduce(
        (
          total,
          match
        ) =>
          total +
          (
            match.stats
              ?.aces ?? 0
          ),
        0
      )

    const acesPerMatch =
      completed.length
        ? aces /
          completed.length
        : 0

    return {
      matches:
        all.length,

      completed:
        completed.length,

      wins,

      winRate,

      setsWon,

      aces,

      acesPerMatch,

      firstServe:
        pointStats
          .firstServePercentage ??
        0,

      rallyWin:
        pointStats
          .rallyWinPercentage ??
        0,
    }
  }


  const totalMatches =
    useMemo(
      () =>
        matches.filter(
          match =>
            players.some(
              player =>
                match.playerAId ===
                String(
                  player.id
                )
            )
        ).length,
      [
        matches,
        players,
      ]
    )


  const playerStatistics =
    useMemo(
      () =>
        players.map(
          player => ({
            player,
            stats:
              getPlayerStats(
                player.id
              ),
          })
        ),
      [
        players,
        matches,
      ]
    )


  const bestWinRate =
    playerStatistics.length
      ? Math.max(
          ...playerStatistics.map(
            item =>
              item.stats
                .winRate
          )
        )
      : 0


  const totalSetsWon =
    playerStatistics.reduce(
      (
        total,
        item
      ) =>
        total +
        item.stats
          .setsWon,
      0
    )


  const sortedPlayers =
    useMemo(
      () => {
        const result =
          [...players]

        result.sort(
          (
            first,
            second
          ) => {
            const firstStats =
              getPlayerStats(
                first.id
              )

            const secondStats =
              getPlayerStats(
                second.id
              )

            switch (
              sortBy
            ) {
              case 'matches':
                return (
                  secondStats.matches -
                  firstStats.matches
                )

              case 'winRate':
                return (
                  secondStats.winRate -
                  firstStats.winRate
                )

              case 'sets':
                return (
                  secondStats.setsWon -
                  firstStats.setsWon
                )

              default:
                return playerName(
                  first
                ).localeCompare(
                  playerName(
                    second
                  )
                )
            }
          }
        )

        return result
      },
      [
        players,
        matches,
        sortBy,
      ]
    )


  const selectedPlayer =
    players.find(
      player =>
        player.id ===
        selectedPlayerId
    ) ??
    players[0] ??
    null


  const selectedStats =
    selectedPlayer
      ? getPlayerStats(
          selectedPlayer.id
        )
      : null


  const selectedMatches =
    useMemo(
      () => {
        if (
          !selectedPlayer
        ) {
          return []
        }

        return completedPlayerMatches(
          selectedPlayer.id
        )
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
          .slice(0, 4)
      },
      [
        selectedPlayer,
        matches,
      ]
    )


  const surfaceStats =
    useMemo(
      () => {
        if (
          !selectedPlayer
        ) {
          return []
        }

        const surfaces = [
          'Hard',
          'Clay',
          'Grass',
          'Indoor',
        ]

        const completed =
          completedPlayerMatches(
            selectedPlayer.id
          )

        return surfaces.map(
          surface => {
            const relevant =
              completed.filter(
                match =>
                  String(
                    match.surface
                  )
                    .toLowerCase()
                    .includes(
                      surface.toLowerCase()
                    )
              )

            const wins =
              relevant.filter(
                match =>
                  playerWonMatch(
                    selectedPlayer.id,
                    match
                  )
              ).length

            const rate =
              relevant.length
                ? Math.round(
                    (
                      wins /
                      relevant.length
                    ) *
                      100
                  )
                : 0

            return {
              surface,
              wins,
              total:
                relevant.length,
              rate,
            }
          }
        )
      },
      [
        selectedPlayer,
        matches,
      ]
    )


  const featuredPlayers =
    sortedPlayers.slice(
      0,
      3
    )


  const handleDelete =
    async (
      playerId: number
    ) => {
      const player =
        players.find(
          item =>
            item.id ===
            playerId
        )

      const confirmed =
        window.confirm(
          `Delete ${
            player
              ? playerName(
                  player
                )
              : 'this player'
          }? All of their matches and recorded stats will also be permanently deleted.`
        )

      if (!confirmed) {
        return
      }

      try {
        setDeletingId(
          playerId
        )

        setError('')

        const theirMatches =
          (
            await getMatches()
          ).filter(
            match =>
              match.player_id ===
              playerId
          )

        for (
          const match
          of theirMatches
        ) {
          const points =
            await getMatchPoints(
              match.id
            )

          await Promise.all(
            points.map(
              async point => {
                try {
                  await deletePoint(
                    point.id
                  )
                } catch (
                  pointError
                ) {
                  console.error(
                    pointError
                  )
                }
              }
            )
          )

          await deleteMatch(
            match.id
          )
        }

        await deletePlayer(
          playerId
        )

        setPlayers(
          current =>
            current.filter(
              player =>
                player.id !==
                playerId
            )
        )

        removePlayer(
          String(playerId)
        )

        if (
          selectedPlayerId ===
          playerId
        ) {
          const nextPlayer =
            players.find(
              player =>
                player.id !==
                playerId
            )

          setSelectedPlayerId(
            nextPlayer?.id ??
              null
          )
        }
      } catch (err) {
        console.error(err)

        setError(
          'Could not fully delete the player. Some of their data may remain — please try again.'
        )
      } finally {
        setDeletingId(
          null
        )
      }
    }


  return (
    <main className="players-production-page">
      <div className="players-page-content">

        <header className="players-page-header">
          <div className="players-title-wrap">
            <div className="players-title-icon">
              <UsersIcon />
            </div>

            <div>
              <h1>
                Players
              </h1>

              <p>
                Manage your players,
                track their progress,
                and view detailed
                statistics.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="players-add-button"
            onClick={
              openAddModal
            }
          >
            <span>
              +
            </span>

            Add Player
          </button>
        </header>


        <FirstVisitTutorial
          pageKey="players"
          title="Your whole roster, at a glance"
          description="Featured player cards up top, then everyone else underneath with their match count, win rate and sets won. Select a player to see their quick stats, surface performance and recent matches, or open their full profile."
          screenshot="/tutorial/players.png"
        />


        {error &&
          !modalOpen && (
            <div className="players-error">
              {error}
            </div>
          )}


        <section className="players-stat-grid">
          <article className="players-stat-card stat-card-blue">
            <div className="players-stat-icon">
              <UsersIcon />
            </div>

            <div>
              <span>
                Total Players
              </span>

              <strong>
                {players.length}
              </strong>

              <PlayerTally value={players.length} />

              <small>
                Active roster
              </small>
            </div>
          </article>


          <article className="players-stat-card stat-card-green">
            <div className="players-stat-icon">
              <ChartIcon />
            </div>

            <div>
              <span>
                Total Matches
                Played
              </span>

              <strong>
                {totalMatches}
              </strong>

              <MetricBar
                value={totalMatches}
                max={Math.max(totalMatches, 10)}
                accent="#20e67b"
                label="Total matches played"
              />

              <small>
                Across all players
              </small>
            </div>
          </article>


          <article className="players-stat-card stat-card-yellow">
            <div className="players-stat-icon">
              <TrophyIcon />
            </div>

            <div>
              <span>
                Best Win Rate
              </span>

              <strong>
                {bestWinRate}%
              </strong>

              <MetricBar
                value={bestWinRate}
                max={100}
                accent="#ffc63e"
                label="Best win rate"
              />

              <small>
                Active roster
              </small>
            </div>
          </article>


          <article className="players-stat-card stat-card-green">
            <div className="players-stat-icon">
              <TrendIcon />
            </div>

            <div>
              <span>
                Total Sets Won
              </span>

              <strong>
                {totalSetsWon}
              </strong>

              <MetricBar
                value={totalSetsWon}
                max={Math.max(totalSetsWon, 10)}
                accent="#20e67b"
                label="Total sets won"
              />

              <small>
                Across all matches
              </small>
            </div>
          </article>
        </section>


        {loading ? (
          <div className="players-loading">
            Loading players...
          </div>
        ) : players.length ===
          0 ? (
          <section className="players-empty">
            <UsersIcon />

            <h2>
              Build your roster
            </h2>

            <p>
              Add your first
              player to begin
              tracking matches
              and performance.
            </p>

            <button
              type="button"
              onClick={
                openAddModal
              }
            >
              + Add Player
            </button>
          </section>
        ) : (
          <div className="players-main-layout">

            <div className="players-left-column">

              <section className="featured-player-grid">
                {featuredPlayers.map(
                  (
                    player,
                    index
                  ) => {
                    const stats =
                      getPlayerStats(
                        player.id
                      )

                    const selected =
                      selectedPlayer?.id ===
                      player.id

                    return (
                      <article
                        key={
                          player.id
                        }
                        className={`featured-player-card ${
                          selected
                            ? 'featured-player-selected'
                            : ''
                        }`}
                        onClick={() => {
                          setSelectedPlayerId(
                            player.id
                          )

                          setSelectedTab(
                            'overview'
                          )
                        }}
                      >
                        <div className="featured-player-photo">
                          <PlayerPhoto
                            player={
                              player
                            }
                          />

                          <div className="featured-player-overlay" />

                          {index ===
                            0 && (
                            <span className="primary-player-badge">
                              Primary
                            </span>
                          )}

                          <button
                            type="button"
                            className="featured-player-menu"
                            aria-label={`Options for ${playerName(
                              player
                            )}`}
                            onClick={
                              event => {
                                event.stopPropagation()

                                openEditModal(
                                  player
                                )
                              }
                            }
                          >
                            •••
                          </button>

                          <div className="featured-player-info">
                            <strong>
                              {playerName(
                                player
                              )}
                            </strong>

                            <span>
                              {player.handedness ? (
                                <HandednessIcon
                                  handedness={player.handedness}
                                  size={18}
                                />
                              ) : 'Handedness not set'}
                            </span>

                            <span>
                              {player.sex ? (
                                <GenderIcon
                                  sex={player.sex}
                                  size={18}
                                />
                              ) : 'Player'}
                            </span>
                          </div>
                        </div>

                        <div className="featured-player-stats">
                          <div>
                            <strong>
                              {
                                stats.matches
                              }
                            </strong>

                            <span>
                              Matches
                            </span>
                          </div>

                          <div>
                            <strong>
                              {
                                stats.winRate
                              }
                              %
                            </strong>

                              <MetricBar
                                value={stats.winRate}
                                max={100}
                                accent="#20e67b"
                                label="Win rate"
                              />

                            <span>
                              Win Rate
                            </span>
                          </div>

                          <div>
                            <strong>
                              {
                                stats.setsWon
                              }
                            </strong>

                            <span>
                              Sets Won
                            </span>
                          </div>
                        </div>
                      </article>
                    )
                  }
                )}
              </section>


              <section className="all-players-panel">
                <div className="all-players-toolbar">
                  <h2>
                    All Players
                  </h2>

                  <div className="players-toolbar-controls">
                    <div className="view-switch">
                      <button
                        type="button"
                        className={
                          viewMode ===
                          'grid'
                            ? 'active'
                            : ''
                        }
                        onClick={() =>
                          setViewMode(
                            'grid'
                          )
                        }
                      >
                        <GridIcon />
                        Grid
                      </button>

                      <button
                        type="button"
                        className={
                          viewMode ===
                          'list'
                            ? 'active'
                            : ''
                        }
                        onClick={() =>
                          setViewMode(
                            'list'
                          )
                        }
                      >
                        <ListIcon />
                        List
                      </button>
                    </div>

                    <select
                      value={
                        sortBy
                      }
                      onChange={
                        event =>
                          setSortBy(
                            event
                              .target
                              .value as SortOption
                          )
                      }
                    >
                      <option value="name">
                        Sort by:
                        Name (A–Z)
                      </option>

                      <option value="matches">
                        Sort by:
                        Matches
                      </option>

                      <option value="winRate">
                        Sort by:
                        Win Rate
                      </option>

                      <option value="sets">
                        Sort by:
                        Sets Won
                      </option>
                    </select>
                  </div>
                </div>


                <div
                  className={
                    viewMode ===
                    'grid'
                      ? 'all-players-list all-players-grid-mode'
                      : 'all-players-list'
                  }
                >
                  {sortedPlayers.map(
                    player => {
                      const stats =
                        getPlayerStats(
                          player.id
                        )

                      const selected =
                        selectedPlayer?.id ===
                        player.id

                      return (
                        <button
                          type="button"
                          key={
                            player.id
                          }
                          className={`all-player-row ${
                            selected
                              ? 'all-player-row-selected'
                              : ''
                          }`}
                          onClick={() => {
                            setSelectedPlayerId(
                              player.id
                            )

                            setSelectedTab(
                              'overview'
                            )
                          }}
                        >
                          <div className="all-player-identity">
                            <PlayerAvatar
                              player={
                                player
                              }
                            />

                            <div>
                              <strong>
                                {playerName(
                                  player
                                )}
                              </strong>

                              <span>
                                ◇{' '}
                                {player.handedness
                                  ? `${player.handedness}-handed`
                                  : 'Not set'}

                                {'  '}

                                ♙{' '}
                                {player.sex ||
                                  'Player'}
                              </span>
                            </div>
                          </div>

                          <div className="all-player-stat">
                            <strong>
                              {
                                stats.matches
                              }
                            </strong>

                            <span>
                              Matches
                            </span>
                          </div>

                          <div className="all-player-stat">
                            <strong>
                              {
                                stats.winRate
                              }
                              %
                            </strong>

                              <MetricBar
                                value={stats.winRate}
                                max={100}
                                accent="#20e67b"
                                label="Win rate"
                              />

                            <span>
                              Win Rate
                            </span>
                          </div>

                          <div className="all-player-stat">
                            <strong>
                              {
                                stats.setsWon
                              }
                            </strong>

                            <span>
                              Sets Won
                            </span>
                          </div>

                          <span className="all-player-arrow">
                            ›
                          </span>
                        </button>
                      )
                    }
                  )}
                </div>
              </section>


              <section className="players-journey-banner">
                <TennisBall />

                <div>
                  <strong>
                    “Better players.
                    Brighter journeys.”
                  </strong>

                  <span>
                    Track progress.
                    Build confidence.
                    Achieve more.
                  </span>
                </div>

                <div className="players-banner-court">
                  <span />
                  <span />
                  <span />
                </div>
              </section>
            </div>


            {selectedPlayer &&
              selectedStats && (
                <aside className="selected-player-panel">

                  <section className="selected-player-hero">
                    <div className="selected-player-photo">
                      <PlayerPhoto
                        player={
                          selectedPlayer
                        }
                      />

                      <div className="selected-player-photo-overlay" />
                    </div>

                    <div className="selected-player-actions">
                      <button
                        type="button"
                        onClick={() =>
                          openEditModal(
                            selectedPlayer
                          )
                        }
                      >
                        <EditIcon />
                        Edit Player
                      </button>

                      <button
                        type="button"
                        className="selected-player-more"
                        onClick={() =>
                          handleDelete(
                            selectedPlayer.id
                          )
                        }
                        disabled={
                          deletingId ===
                          selectedPlayer.id
                        }
                        aria-label="Delete player"
                      >
                        <TrashIcon />
                      </button>
                    </div>

                    <div className="selected-player-profile">
                      <strong>
                        {playerName(
                          selectedPlayer
                        )}
                      </strong>

                      <span className="selected-player-location">
                        🎾 MatchPoint
                        Player
                      </span>

                      <div className="selected-player-meta">
                        <span>
                          {selectedPlayer.handedness ? (
                            <HandednessIcon
                              handedness={selectedPlayer.handedness}
                              size={20}
                            />
                          ) : 'Handedness not set'}
                        </span>

                        <span>
                          {selectedPlayer.sex ? (
                            <GenderIcon
                              sex={selectedPlayer.sex}
                              size={20}
                            />
                          ) : 'Player'}
                        </span>

                        <span>
                          Age{' '}
                          {
                            selectedPlayer.age
                          }
                        </span>
                      </div>

                      <span className="selected-primary-badge">
                        Primary Player
                      </span>
                    </div>
                  </section>


                  <nav className="selected-player-tabs">
                    <button
                      type="button"
                      className={
                        selectedTab ===
                        'overview'
                          ? 'active'
                          : ''
                      }
                      onClick={() =>
                        setSelectedTab(
                          'overview'
                        )
                      }
                    >
                      Overview
                    </button>

                    <button
                      type="button"
                      className={
                        selectedTab ===
                        'statistics'
                          ? 'active'
                          : ''
                      }
                      onClick={() =>
                        setSelectedTab(
                          'statistics'
                        )
                      }
                    >
                      Statistics
                    </button>

                    <button
                      type="button"
                      className={
                        selectedTab ===
                        'matches'
                          ? 'active'
                          : ''
                      }
                      onClick={() =>
                        setSelectedTab(
                          'matches'
                        )
                      }
                    >
                      Recent Matches
                    </button>

                    <button
                      type="button"
                      className={
                        selectedTab ===
                        'notes'
                          ? 'active'
                          : ''
                      }
                      onClick={() =>
                        setSelectedTab(
                          'notes'
                        )
                      }
                    >
                      Notes
                    </button>
                  </nav>


                  {(selectedTab ===
                    'overview' ||
                    selectedTab ===
                      'statistics') && (
                    <>
                      <section className="selected-section">
                        <div className="selected-section-header">
                          <h3>
                            Quick Stats
                          </h3>

                          <Link
                            to="/analytics"
                          >
                            View Analytics
                            →
                          </Link>
                        </div>

                        <div className="quick-stat-grid">
                          <div className="quick-stat-card quick-green">
                            <TrophyIcon />

                            <strong>
                              {
                                selectedStats.winRate
                              }
                              %
                            </strong>

                            <MetricBar
                              value={selectedStats.winRate}
                              max={100}
                              accent="#20e67b"
                              label="Win rate"
                            />

                            <span>
                              Win Rate
                            </span>
                          </div>

                          <div className="quick-stat-card quick-blue">
                            <ChartIcon />

                            <strong>
                              {
                                selectedStats.setsWon
                              }
                            </strong>

                            <MetricBar
                              value={selectedStats.setsWon}
                              max={Math.max(selectedStats.setsWon, 10)}
                              accent="#6f91ff"
                              label="Sets won"
                            />

                            <span>
                              Sets Won
                            </span>
                          </div>

                          <div className="quick-stat-card quick-cyan">
                            <TrendIcon />

                            <strong>
                              {
                                selectedStats.firstServe
                              }
                              %
                            </strong>

                            <MetricBar
                              value={selectedStats.firstServe}
                              max={100}
                              accent="#35d7e8"
                              label="First serve percentage"
                            />

                            <span>
                              1st Serve
                            </span>
                          </div>

                          <div className="quick-stat-card quick-yellow">
                            <BoltIcon />

                            <strong>
                              {selectedStats.acesPerMatch.toFixed(
                                1
                              )}
                            </strong>

                            <MetricBar
                              value={selectedStats.acesPerMatch}
                              max={Math.max(selectedStats.acesPerMatch, 10)}
                              accent="#ffc63e"
                              label="Aces per match"
                            />

                            <span>
                              Aces / Match
                            </span>
                          </div>
                        </div>
                      </section>


                      <section className="selected-section">
                        <div className="selected-section-header">
                          <h3>
                            Surface Performance
                          </h3>

                          <span>
                            Win Rate
                          </span>
                        </div>

                        <div className="surface-performance-list">
                          {surfaceStats.map(
                            item => (
                              <div
                                key={
                                  item.surface
                                }
                                className="surface-performance-row"
                              >
                                <span>
                                  {
                                    item.surface
                                  }
                                </span>

                                <div className="surface-performance-track">
                                  <span
                                    className={`surface-fill surface-${item.surface.toLowerCase()}`}
                                    style={{
                                      width:
                                        `${item.rate}%`,
                                    }}
                                  />
                                </div>

                                <strong>
                                  {
                                    item.rate
                                  }
                                  %
                                </strong>

                                <small>
                                  {
                                    item.wins
                                  }
                                  -
                                  {Math.max(
                                    0,
                                    item.total -
                                      item.wins
                                  )}
                                </small>
                              </div>
                            )
                          )}
                        </div>
                      </section>
                    </>
                  )}


                  {(selectedTab ===
                    'overview' ||
                    selectedTab ===
                      'matches') && (
                    <section className="selected-section selected-recent-section">
                      <div className="selected-section-header">
                        <h3>
                          Recent Matches
                        </h3>

                        <Link to="/matches">
                          View All →
                        </Link>
                      </div>

                      {selectedMatches.length >
                      0 ? (
                        <div className="selected-match-list">
                          {selectedMatches.map(
                            match => {
                              const won =
                                playerWonMatch(
                                  selectedPlayer.id,
                                  match
                                )

                              const selectedIsA =
                                match.playerAId ===
                                String(
                                  selectedPlayer.id
                                )

                              const opponent =
                                selectedIsA
                                  ? match.playerBName
                                  : 'Opponent'

                              return (
                                <Link
                                  key={
                                    match.id
                                  }
                                  to={`/matches/${match.id}`}
                                  className="selected-match-row"
                                >
                                  <div>
                                    <strong>
                                      vs{' '}
                                      {
                                        opponent
                                      }
                                    </strong>

                                    <span>
                                      {formatDate(
                                        match.playedAt
                                      )}
                                    </span>
                                  </div>

                                  <span
                                    className={
                                      won
                                        ? 'selected-result selected-result-win'
                                        : 'selected-result selected-result-loss'
                                    }
                                  >
                                    {won
                                      ? 'W'
                                      : 'L'}
                                  </span>

                                  <strong className="selected-match-score">
                                    {formatMatchScore(
                                      match.state
                                    )}
                                  </strong>

                                  <span className={`selected-surface selected-surface-${String(
                                    match.surface
                                  ).toLowerCase()}`}>
                                    {
                                      match.surface
                                    }
                                  </span>
                                </Link>
                              )
                            }
                          )}
                        </div>
                      ) : (
                        <div className="selected-empty-state">
                          No completed
                          matches yet.
                        </div>
                      )}
                    </section>
                  )}


                  {selectedTab ===
                    'notes' && (
                    <section className="selected-section selected-notes-tab">
                      <h3>
                        Coach Notes
                      </h3>

                      <p>
                        Open this
                        player's full
                        profile to view
                        and manage their
                        coaching notes.
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/players/${selectedPlayer.id}`
                          )
                        }
                      >
                        Open Player
                        Profile
                      </button>
                    </section>
                  )}


                  <Link
                    className="selected-full-profile"
                    to={`/players/${selectedPlayer.id}`}
                  >
                    View Full Player
                    Profile →
                  </Link>
                </aside>
              )}
          </div>
        )}
      </div>


      {modalOpen && (
        <div
          className="player-modal-backdrop"
          onMouseDown={
            closeModal
          }
        >
          <div
            className="player-modal"
            onMouseDown={
              event =>
                event.stopPropagation()
            }
          >
            <div className="player-modal-header">
              <div>
                <span>
                  MATCHPOINT ROSTER
                </span>

                <h2>
                  {editingPlayer
                    ? 'Edit Player'
                    : 'Add Player'}
                </h2>

                <p>
                  {editingPlayer
                    ? 'Update player profile information.'
                    : 'Add a player to your coaching roster.'}
                </p>
              </div>

              <button
                type="button"
                className="player-modal-close"
                onClick={
                  closeModal
                }
              >
                ×
              </button>
            </div>


            <form
              onSubmit={
                handleSubmit
              }
              className="player-production-form"
            >
              <div className="player-form-photo-row">
                <label
                  className="production-photo-picker"
                  htmlFor="production-player-photo"
                >
                  {form.photo ? (
                    <img
                      src={
                        form.photo
                      }
                      alt="Player preview"
                    />
                  ) : (
                    <span>
                      +
                    </span>
                  )}

                  <input
                    id="production-player-photo"
                    type="file"
                    accept="image/*"
                    onChange={
                      handlePhotoChange
                    }
                  />
                </label>

                <div>
                  <strong>
                    Player Photo
                  </strong>

                  <p>
                    Add a clear
                    player image.
                  </p>

                  <label
                    className="production-upload-button"
                    htmlFor="production-player-photo"
                  >
                    Choose Photo
                  </label>
                </div>
              </div>


              <div className="player-form-grid">
                <label>
                  <span>
                    First Name
                  </span>

                  <input
                    value={
                      form.name
                    }
                    onChange={
                      updateField(
                        'name'
                      )
                    }
                    placeholder="First name"
                    required
                  />
                </label>

                <label>
                  <span>
                    Last Name
                  </span>

                  <input
                    value={
                      form.surname
                    }
                    onChange={
                      updateField(
                        'surname'
                      )
                    }
                    placeholder="Surname"
                    required
                  />
                </label>

                <label>
                  <span>
                    Age
                  </span>

                  <input
                    type="number"
                    min={1}
                    value={
                      form.age
                    }
                    onChange={
                      updateField(
                        'age'
                      )
                    }
                    placeholder="Age"
                    required
                  />
                </label>

                <label>
                  <span>
                    Height (cm)
                  </span>

                  <input
                    type="number"
                    min={1}
                    value={
                      form.height
                    }
                    onChange={
                      updateField(
                        'height'
                      )
                    }
                    placeholder="e.g. 183"
                  />
                </label>

                <label>
                  <span>
                    Handedness
                  </span>

                  <select
                    value={
                      form.handedness
                    }
                    onChange={
                      updateField(
                        'handedness'
                      )
                    }
                  >
                    <option value="">
                      Select
                    </option>

                    <option value="Right">
                      Right-handed
                    </option>

                    <option value="Left">
                      Left-handed
                    </option>
                  </select>
                </label>

                <label>
                  <span>
                    Sex
                  </span>

                  <select
                    value={
                      form.sex
                    }
                    onChange={
                      updateField(
                        'sex'
                      )
                    }
                  >
                    <option value="">
                      Select
                    </option>

                    <option value="Male">
                      Male
                    </option>

                    <option value="Female">
                      Female
                    </option>
                  </select>
                </label>
              </div>


              {error && (
                <div className="player-modal-error">
                  {error}
                </div>
              )}


              <div className="player-modal-actions">
                <button
                  type="button"
                  className="player-modal-cancel"
                  onClick={
                    closeModal
                  }
                  disabled={
                    submitting
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="player-modal-save"
                  disabled={
                    submitting
                  }
                >
                  {submitting
                    ? 'Saving...'
                    : editingPlayer
                      ? 'Save Changes'
                      : '+ Add Player'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  )
}


function PlayerPhoto({
  player,
}: {
  player: Player
}) {
  const [
    broken,
    setBroken,
  ] = useState(false)

  if (
    player.photo &&
    !broken
  ) {
    return (
      <img
        src={
          player.photo
        }
        alt={playerName(
          player
        )}
        onError={() =>
          setBroken(true)
        }
      />
    )
  }

  return (
    <div className="player-photo-fallback">
      <span>
        {player.first_name
          .charAt(0)
          .toUpperCase()}
        {player.last_name
          .charAt(0)
          .toUpperCase()}
      </span>

      <UsersIcon />
    </div>
  )
}


function PlayerAvatar({
  player,
}: {
  player: Player
}) {
  const [
    broken,
    setBroken,
  ] = useState(false)

  if (
    player.photo &&
    !broken
  ) {
    return (
      <img
        className="all-player-avatar"
        src={
          player.photo
        }
        alt=""
        onError={() =>
          setBroken(true)
        }
      />
    )
  }

  return (
    <span className="all-player-avatar all-player-avatar-fallback">
      {player.first_name
        .charAt(0)
        .toUpperCase()}
      {player.last_name
        .charAt(0)
        .toUpperCase()}
    </span>
  )
}