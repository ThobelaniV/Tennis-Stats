import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Card } from '../../Components/dashboard/Card'
import { EditableNote } from '../../Components/common/EditableNote'
import { GenderIcon } from '../../Components/common/GenderIcon'
import { HandednessIcon } from '../../Components/common/HandednessIcon'
import { FirstVisitTutorial } from '../../Components/common/FirstVisitTutorial'
import PerformanceRadar from '../../Components/analytics/PerformanceRadar'
import PerformanceEvolution from '../../Components/analytics/PerformanceEvolution'
import PageHelp from '../../routes/PageHelp'
import { useData } from '../../context/DataContext'
import { computePlayerStats } from '../../utils/playerStats'
import { computePerformanceProfile, computePointStats } from '../../utils/pointStats'
import { initials } from '../../utils/initials'
import { fullName } from '../../utils/playerName'
import { teamAName, teamBName } from '../../utils/matchDisplay'
import { formatMatchScore } from '../../utils/tennisScoring'
import { adaptBackendMatch, adaptBackendPlayer } from '../../utils/backendMatch'
import { fileToResizedDataUrl } from '../../utils/imageResize'
import { getPlayer as getPlayerApi, updatePlayer as updatePlayerApi } from '../../services/playerService'
import { getMatches as getMatchesApi } from '../../services/matchService'
import {
  getPlayerNotes,
  createNote,
  updateNote,
  deleteNote,
  type CoachNote,
} from '../../services/noteService'
import {
  getPlayerTrainingFocus,
  createTrainingFocus,
  updateTrainingFocus,
  deleteTrainingFocus,
  type TrainingFocusItem,
} from '../../services/trainingFocusService'
import { CalendarIcon, MedalIcon, NotesIcon, PulseIcon, RacketIcon, TrophyIcon } from '../../Components/dashboard/icons'
import './PlayerAnalyticsPage.css'

// Markers so the single player-level "Suggested training" / "Coach note" rows
// stay identifiable if per-match / list features are added later.
const TRAINING_TITLE = 'Suggested training'
const COACH_NOTE_CATEGORY = 'general'

const emptyProfileForm = {
  name: '',
  surname: '',
  age: '',
  handedness: '',
  sex: '',
  height: '',
  photo: '',
}

export function PlayerAnalyticsPage() {
  const { playerId } = useParams<{ playerId: string }>()
  const { players, matches, getPlayer, upsertPlayer, upsertMatch, updatePlayer } = useData()
  const player = playerId ? getPlayer(playerId) : undefined

  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState(emptyProfileForm)
  const [profileError, setProfileError] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)

  const [activeTab, setActiveTab] = useState<'evolution' | 'games' | 'radar' | 'court' | 'training' | 'notes'>('evolution')
  const [gameSearch, setGameSearch] = useState('')
  const [calendarMonth, setCalendarMonth] = useState(() => new Date())
  const [calendarOpen, setCalendarOpen] = useState(false)

  // The roster page talks to the FastAPI backend, so a player opened from there
  // isn't in the local DataContext store yet. Pull the player (and their
  // matches) across so the rest of this page can render unchanged.
  const [hydrationFailed, setHydrationFailed] = useState(false)

  // Falls back to initials if the stored photo can't be loaded.
  const [photoBroken, setPhotoBroken] = useState(false)
  useEffect(() => {
    setPhotoBroken(false)
  }, [player?.photo])

  useEffect(() => {
    if (!player) return

    setProfileForm({
      name: player.name ?? '',
      surname: player.surname ?? '',
      age: player.age ? String(player.age) : '',
      handedness: player.handedness ?? '',
      sex: player.sex ?? '',
      height: player.height ? String(player.height) : '',
      photo: player.photo ?? '',
    })
  }, [player])

  // Refetch this player (and their matches) fresh from the backend on every
  // visit rather than only the first time they're missing from DataContext --
  // otherwise a match played or edited elsewhere since this player was last
  // cached wouldn't show up here until a full page reload.
  useEffect(() => {
    if (!playerId) return

    let cancelled = false

    ;(async () => {
      try {
        const [backendPlayer, backendMatches] = await Promise.all([
          getPlayerApi(Number(playerId)),
          getMatchesApi(),
        ])

        if (cancelled) return

        upsertPlayer(adaptBackendPlayer(backendPlayer))

        backendMatches
          .filter((m) => m.player_id === Number(playerId))
          .forEach((m) => upsertMatch(adaptBackendMatch(m)))
      } catch (err) {
        console.error('Failed to load player analytics:', err)
        if (!cancelled) setHydrationFailed(true)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [playerId, upsertPlayer, upsertMatch])

  // Player-level coaching content now lives on the backend (coach_notes /
  // training_focus), not on the player record.
  const [coachNoteRow, setCoachNoteRow] = useState<CoachNote | null>(null)
  const [trainingRow, setTrainingRow] = useState<TrainingFocusItem | null>(null)

  useEffect(() => {
    if (!playerId) return
    let cancelled = false

    ;(async () => {
      try {
        const [notes, focus] = await Promise.all([
          getPlayerNotes(Number(playerId)),
          getPlayerTrainingFocus(Number(playerId)),
        ])
        if (cancelled) return
        setCoachNoteRow(
          notes.find((n) => n.match_id === null && n.category === COACH_NOTE_CATEGORY) ?? null,
        )
        setTrainingRow(
          focus.find((f) => f.match_id === null && f.title === TRAINING_TITLE) ?? null,
        )
      } catch (err) {
        console.error('Failed to load player notes:', err)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [playerId])

  if (!player) {
    if (hydrationFailed || !playerId) {
      return <Navigate to="/players" replace />
    }

    return (
      <div className="page">
        <p className="empty-state">Loading player...</p>
      </div>
    )
  }

  const updateProfileField =
    (field: keyof typeof emptyProfileForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setProfileForm((prev) => ({
        ...prev,
        [field]: e.target.value,
      }))
    }

  const handleProfilePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (!file) {
      return
    }

    try {
      const dataUrl = await fileToResizedDataUrl(file)
      setProfileForm((prev) => ({ ...prev, photo: dataUrl }))
    } catch (err) {
      console.error(err)
      setProfileError('Could not read that image.')
    }
  }

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!player) {
      return
    }

    const firstName = profileForm.name.trim()
    const lastName = profileForm.surname.trim()

    if (!firstName || !lastName || !profileForm.age) {
      setProfileError('Name, surname and age are required.')
      return
    }

    const age = Number(profileForm.age)
    const height = profileForm.height ? Number(profileForm.height) : null

    if (Number.isNaN(age) || age <= 0) {
      setProfileError('Please enter a valid age.')
      return
    }

    if (height !== null && (Number.isNaN(height) || height <= 0)) {
      setProfileError('Please enter a valid height.')
      return
    }

    try {
      setProfileSaving(true)
      setProfileError('')

      const updated = await updatePlayerApi(Number(player.id), {
        first_name: firstName,
        last_name: lastName,
        age,
        handedness: profileForm.handedness.trim() || null,
        sex: profileForm.sex.trim() || null,
        height,
        photo: profileForm.photo.trim() || null,
      })

      const nextPlayer = adaptBackendPlayer(updated)
      upsertPlayer(nextPlayer)
      updatePlayer(player.id, {
        name: nextPlayer.name,
        surname: nextPlayer.surname,
        age: nextPlayer.age,
        handedness: nextPlayer.handedness,
        sex: nextPlayer.sex,
        height: nextPlayer.height,
        photo: nextPlayer.photo,
      })

      setIsEditingProfile(false)
    } catch (err) {
      console.error('Failed to update player profile:', err)
      setProfileError('Could not save the profile changes.')
    } finally {
      setProfileSaving(false)
    }
  }

  const saveTraining = async (value: string) => {
    const text = value.trim()
    try {
      if (!text) {
        if (trainingRow) {
          await deleteTrainingFocus(trainingRow.id)
          setTrainingRow(null)
        }
        return
      }
      if (trainingRow) {
        setTrainingRow(await updateTrainingFocus(trainingRow.id, { description: text }))
      } else {
        setTrainingRow(
          await createTrainingFocus({
            player_id: Number(player.id),
            title: TRAINING_TITLE,
            description: text,
          }),
        )
      }
    } catch (err) {
      console.error('Failed to save training focus:', err)
      alert('Could not save the training note. Please try again.')
    }
  }

  const saveCoachNote = async (value: string) => {
    const text = value.trim()
    try {
      if (!text) {
        if (coachNoteRow) {
          await deleteNote(coachNoteRow.id)
          setCoachNoteRow(null)
        }
        return
      }
      const body = {
        player_id: Number(player.id),
        note: text,
        category: COACH_NOTE_CATEGORY,
      }
      if (coachNoteRow) {
        setCoachNoteRow(await updateNote(coachNoteRow.id, body))
      } else {
        setCoachNoteRow(await createNote(body))
      }
    } catch (err) {
      console.error('Failed to save coach note:', err)
      alert('Could not save the coach note. Please try again.')
    }
  }

  // Reuse the same win/loss computation the Dashboard leaderboard uses, then pick
  // out this one player's row.
  const stats = computePlayerStats(players, matches).find((s) => s.player.id === player.id)
  const completedMatches = stats?.completedMatches ?? 0
  const winRate = stats?.winRate ?? 0

  // Every match this player is part of, most recent first. Create Match always
  // assigns the roster pick to side A and the opponent as a free-text guest, so
  // in practice this player is always A -- but this also covers B in case a
  // roster player is ever selectable as the opponent later.
  const playerMatches = matches
    .filter((m) => m.playerAId === player.id || m.playerBId === player.id)
    .slice()
    .sort((a, b) => (a.playedAt < b.playedAt ? 1 : -1))

  // Performance Journey: one figure per match, oldest -> newest, feeding the
  // Performance Evolution chart. playerMatches is newest-first, so reverse it.
  const evolutionPoints = playerMatches
    .filter((m) => (m.pointLog?.length ?? 0) > 0)
    .slice()
    .reverse()
    .map((m) => computePerformanceProfile(m.pointLog ?? []))

  // Aces/double-faults are recorded live (see LiveMatchPage) and saved onto each
  // match as match.stats; games-played comes from summing every set's game count.
  // Totals include in-progress matches too, so the averages update live.
  const onCourtTotals = playerMatches.reduce(
    (acc, m) => ({
      games: acc.games + m.state.sets.reduce((sum, s) => sum + s.a + s.b, 0),
      aces: acc.aces + (m.stats?.aces ?? 0),
      doubleFaults: acc.doubleFaults + (m.stats?.doubleFaults ?? 0),
    }),
    { games: 0, aces: 0, doubleFaults: 0 },
  )
  const perGame = (total: number) => (onCourtTotals.games > 0 ? (total / onCourtTotals.games).toFixed(1) : '—')
  const perMatch = (total: number) => (playerMatches.length > 0 ? (total / playerMatches.length).toFixed(1) : '—')

  // Serve/rally percentages across every recorded point, plotted as one shape
  // so a coach can see at a glance which parts of the game are strong.
  const pointStats = computePointStats(playerMatches.flatMap((m) => m.pointLog ?? []))
  const gamesWon = playerMatches.reduce((sum, m) => sum + m.state.sets.reduce((s, set) => s + set.a, 0), 0)
  const gamesWonPercentage = onCourtTotals.games > 0 ? Math.round((gamesWon / onCourtTotals.games) * 100) : 0

  const radarMetrics = [
    { label: '1st Serve %', symbol: <img src="/serving.png" alt="" />, value: pointStats.firstServePercentage },
    { label: '1st Serve Won %', symbol: '🎯', value: pointStats.firstServePointsWonPercentage },
    { label: '2nd Serve Won %', symbol: '↪', value: pointStats.secondServePointsWonPercentage },
    { label: 'Rally Win %', symbol: '↔', value: pointStats.rallyWinPercentage },
    { label: 'Games Won %', symbol: '🏆', value: gamesWonPercentage },
  ]

  type Attr = { label: string; value: ReactNode }

  const attributes = (
    [
      player.age ? { label: 'Age', value: String(player.age) } : null,
      player.height ? { label: 'Height', value: `${player.height} cm` } : null,
      player.handedness
        ? {
            label: 'Handedness',
            value: (
              <span className="player-attr-handedness">
                <HandednessIcon handedness={player.handedness} size={28} />
              </span>
            ),
          }
        : null,
      player.sex
        ? {
            label: 'Sex',
            value: (
              <span className="player-attr-gender">
                <GenderIcon sex={player.sex} size={16} />
              </span>
            ),
          }
        : null,
    ] as (Attr | null)[]
  ).filter((a): a is Attr => a !== null)

  // Recent Games rows, each with the fields the table needs precomputed.
  const gameRows = playerMatches.map((m) => {
    const isPlayerA = m.playerAId === player.id
    const opponentName = isPlayerA ? teamBName(m, getPlayer) : teamAName(m, getPlayer)
    const isCompleted = m.status === 'completed'
    const isUpcoming = m.status === 'upcoming'
    const won = isCompleted && m.state.winner === (isPlayerA ? 'A' : 'B')
    const resultLabel = isCompleted ? (won ? 'Win' : 'Loss') : isUpcoming ? 'Upcoming' : 'Live'
    const resultClass = isCompleted ? (won ? 'tag tag-win' : 'tag tag-loss') : isUpcoming ? 'tag tag-upcoming' : 'tag tag-live'
    const gameLink = isCompleted ? `/analytics/${m.id}` : `/matches/${m.id}`
    return { match: m, opponentName, won, isCompleted, resultLabel, resultClass, gameLink }
  })

  const wins = gameRows.filter((g) => g.won).length

  const filteredGameRows = gameSearch.trim()
    ? gameRows.filter((g) => g.opponentName.toLowerCase().includes(gameSearch.trim().toLowerCase()))
    : gameRows

  // Match Calendar: a plain month grid (leading/trailing days from the
  // neighbouring months included, dimmed) with a dot under any day that has
  // one of this player's matches -- built from real match dates, nothing
  // simulated.
  const matchDateKeys = new Set(
    playerMatches.map((m) => {
      const d = new Date(m.playedAt)
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
    }),
  )
  const calYear = calendarMonth.getFullYear()
  const calMonthIndex = calendarMonth.getMonth()
  const calGridStart = new Date(calYear, calMonthIndex, 1 - new Date(calYear, calMonthIndex, 1).getDay())
  const todayKey = new Date().toDateString()
  const calendarCells = Array.from({ length: 42 }, (_, i) => {
    const date = new Date(calGridStart)
    date.setDate(calGridStart.getDate() + i)
    return {
      date,
      inMonth: date.getMonth() === calMonthIndex,
      isToday: date.toDateString() === todayKey,
      hasMatch: matchDateKeys.has(`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`),
    }
  })
  const shiftCalendarMonth = (delta: number) =>
    setCalendarMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1))

  const tabs: { key: typeof activeTab; label: string }[] = [
    { key: 'evolution', label: 'Performance Evolution' },
    { key: 'games', label: 'Recent Games' },
    { key: 'radar', label: 'Performance Radar' },
    { key: 'court', label: 'On the court' },
    { key: 'training', label: 'Suggested Training' },
    { key: 'notes', label: 'Coach Notes' },
  ]

  return (
    <div className="page pa-page">
      <header className="page-header">
        <div>
          <h1>{fullName(player)}</h1>
          <p className="page-subtitle">Player profile · Roster #{player.id}</p>
        </div>

        <div className="player-page-actions">
          <label className="pa-search">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              placeholder="Search recent games..."
              value={gameSearch}
              onChange={(e) => setGameSearch(e.target.value)}
            />
          </label>

          <Link className="btn-primary pa-new-record" to="/create-match">
            + New Record
          </Link>

          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              setIsEditingProfile(true)
              setProfileError('')
            }}
          >
            Edit profile
          </button>

          <Link className="btn-ghost" to="/players">
            Back to roster
          </Link>

          <PageHelp />
        </div>
      </header>

      <FirstVisitTutorial
        pageKey="player-profile"
        title="Everything about one player"
        description="Profile details, a form guide, matches played, a performance-over-time chart and shape, recent games and on-court averages -- plus a spot for training notes and coaching observations."
        screenshot="/tutorial/player-profile.png"
      />

      {/* Same KPI-card recipe as the Matches page's .match-kpi-card (icon
          badge + label/value/detail) -- real numbers only, nothing simulated
          (no tournaments/playing-time concept exists in this app's data
          model, so those don't appear here). */}
      <div className="pa-kpi-grid">
        <article className="pa-kpi-card">
          <div className="pa-kpi-icon kpi-green">
            <PulseIcon size={20} />
          </div>
          <div>
            <span>Matches Played</span>
            <strong>{playerMatches.length}</strong>
            <small>wins: {wins}</small>
          </div>
        </article>

        <article className="pa-kpi-card">
          <div className="pa-kpi-icon kpi-blue">
            <TrophyIcon size={20} />
          </div>
          <div>
            <span>Win Rate</span>
            <strong>{completedMatches === 0 ? '—' : `${Math.round(winRate * 100)}%`}</strong>
            <small>{completedMatches === 0 ? 'No completed matches yet' : `${wins} of ${completedMatches} matches`}</small>
          </div>
        </article>
      </div>

      <div className="pa-main-grid">
        <div className="pa-main-col">
          <div className="pa-tabs" role="tablist">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                className={activeTab === tab.key ? 'active' : ''}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="pa-tab-panel">
            {activeTab === 'evolution' && <PerformanceEvolution points={evolutionPoints} />}

            {activeTab === 'radar' && <PerformanceRadar metrics={radarMetrics} />}

            {activeTab === 'games' && (
              <Card>
                <div className="help-head">
                  <h3 className="heading-icon">
                    <MedalIcon size={18} />
                    Recent games
                  </h3>
                </div>

                {playerMatches.length === 0 ? (
                  <p className="empty-state">No matches recorded yet for this player.</p>
                ) : filteredGameRows.length === 0 ? (
                  <p className="empty-state">No games match "{gameSearch}".</p>
                ) : (
                  <div className="pa-games-table-wrap">
                    <table className="pa-games-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Opponent</th>
                          <th>Surface</th>
                          <th>Type</th>
                          <th>Score</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredGameRows.map(({ match: m, opponentName, resultLabel, resultClass, gameLink }) => (
                          <tr key={m.id}>
                            <td>
                              <Link to={gameLink} className="pa-games-table-date-link">
                                {new Date(m.playedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                              </Link>
                            </td>
                            <td>{opponentName}</td>
                            <td>{m.surface}</td>
                            <td>{m.format ?? 'Singles'}</td>
                            <td>{formatMatchScore(m.state)}</td>
                            <td>
                              <span className={resultClass}>{resultLabel}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            )}

            {activeTab === 'court' && (
              <Card>
                <h3 className="heading-icon">
                  <RacketIcon size={18} />
                  On the court
                </h3>
                <dl className="profile-details">
                  <div>
                    <dt>Aces / game</dt>
                    <dd>{perGame(onCourtTotals.aces)}</dd>
                  </div>
                  <div>
                    <dt>Aces / match</dt>
                    <dd>{perMatch(onCourtTotals.aces)}</dd>
                  </div>
                  <div>
                    <dt>Double faults / game</dt>
                    <dd>{perGame(onCourtTotals.doubleFaults)}</dd>
                  </div>
                  <div>
                    <dt>Double faults / match</dt>
                    <dd>{perMatch(onCourtTotals.doubleFaults)}</dd>
                  </div>
                </dl>
              </Card>
            )}

            {activeTab === 'training' && (
              <EditableNote
                title="Suggested training"
                icon={RacketIcon}
                value={trainingRow?.description ?? ''}
                placeholder="No training notes yet. Click Edit to add some."
                bulleted
                onSave={saveTraining}
              />
            )}

            {activeTab === 'notes' && (
              <EditableNote
                title="Coach note"
                icon={NotesIcon}
                value={coachNoteRow?.note ?? ''}
                placeholder="No notes yet. Click Edit to add one."
                onSave={saveCoachNote}
              />
            )}
          </div>
        </div>

        <aside className="pa-sidebar">
          <Card className="player-profile-card pa-identity-card">
            {player.photo && !photoBroken ? (
              <img
                className="player-photo"
                src={player.photo}
                alt={fullName(player)}
                onError={() => setPhotoBroken(true)}
              />
            ) : (
              <div className="player-photo player-photo--fallback">{initials(fullName(player))}</div>
            )}

            <div className="player-profile-info">
              <h2>{fullName(player)}</h2>
              <p className="player-profile-sub">On your roster</p>

              {attributes.length > 0 ? (
                <dl className="player-attrs">
                  {attributes.map((attr) => (
                    <div key={attr.label}>
                      <dt>{attr.label}</dt>
                      <dd>{attr.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="empty-state">No profile details captured yet.</p>
              )}
            </div>
          </Card>

          <button type="button" className="pa-calendar-launcher" onClick={() => setCalendarOpen(true)}>
            <span className="pa-calendar-launcher-icon">
              <CalendarIcon size={18} />
            </span>
            <span className="pa-calendar-launcher-copy">
              <strong>Match Calendar</strong>
              <small>View this player's schedule</small>
            </span>
            <span className="pa-calendar-launcher-arrow">→</span>
          </button>
        </aside>
      </div>

      {calendarOpen && (
        <div className="pa-calendar-modal-backdrop" onClick={() => setCalendarOpen(false)}>
          <div className="pa-calendar-modal" onClick={(event) => event.stopPropagation()}>
            <div className="pa-calendar-modal-header">
              <div>
                <span className="pa-modal-eyebrow">PLAYER SCHEDULE</span>
                <h3>Match Calendar</h3>
              </div>

              <button
                type="button"
                className="pa-modal-close"
                onClick={() => setCalendarOpen(false)}
                aria-label="Close match calendar"
              >
                ×
              </button>
            </div>

            <div className="pa-calendar-head">
              <p className="pa-calendar-month">
                {calendarMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
              </p>
              <div className="pa-calendar-nav">
                <button type="button" aria-label="Previous month" onClick={() => shiftCalendarMonth(-1)}>
                  ‹
                </button>
                <button type="button" aria-label="Next month" onClick={() => shiftCalendarMonth(1)}>
                  ›
                </button>
              </div>
            </div>

            <div className="pa-calendar-grid">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <span key={i} className="pa-calendar-weekday">
                  {d}
                </span>
              ))}
              {calendarCells.map((cell, i) => (
                <span
                  key={i}
                  className={[
                    'pa-calendar-day',
                    cell.inMonth ? '' : 'pa-calendar-day-out',
                    cell.isToday ? 'pa-calendar-day-today' : '',
                    cell.hasMatch ? 'pa-calendar-day-match' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {cell.date.getDate()}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {isEditingProfile && (
        <div className="player-modal-backdrop" onMouseDown={() => setIsEditingProfile(false)}>
          <div className="player-modal" onMouseDown={(event) => event.stopPropagation()}>
            <div className="player-modal-header">
              <div>
                <span>MATCHPOINT ROSTER</span>
                <h2>Edit Player</h2>
                <p>Update player profile information.</p>
              </div>

              <button
                type="button"
                className="player-modal-close"
                onClick={() => setIsEditingProfile(false)}
              >
                ×
              </button>
            </div>

            <form className="player-production-form" onSubmit={saveProfile}>
              <div className="player-form-photo-row">
                <label className="production-photo-picker" htmlFor="edit-player-photo">
                  {profileForm.photo ? (
                    <img src={profileForm.photo} alt="Player preview" />
                  ) : (
                    <span>+</span>
                  )}

                  <input id="edit-player-photo" type="file" accept="image/*" onChange={handleProfilePhotoChange} />
                </label>

                <div>
                  <strong>Player Photo</strong>
                  <p>Add a clear player image.</p>
                  <label className="production-upload-button" htmlFor="edit-player-photo">
                    Choose Photo
                  </label>
                </div>
              </div>

              <div className="player-form-grid">
                <label>
                  <span>First Name</span>
                  <input value={profileForm.name} onChange={updateProfileField('name')} placeholder="First name" required />
                </label>

                <label>
                  <span>Last Name</span>
                  <input value={profileForm.surname} onChange={updateProfileField('surname')} placeholder="Surname" required />
                </label>

                <label>
                  <span>Age</span>
                  <input type="number" min={1} value={profileForm.age} onChange={updateProfileField('age')} placeholder="Age" required />
                </label>

                <label>
                  <span>Height (cm)</span>
                  <input type="number" min={1} value={profileForm.height} onChange={updateProfileField('height')} placeholder="e.g. 183" />
                </label>

                <label>
                  <span>Handedness</span>
                  <select value={profileForm.handedness} onChange={updateProfileField('handedness')}>
                    <option value="">Select</option>
                    <option value="Right">Right-handed</option>
                    <option value="Left">Left-handed</option>
                  </select>
                </label>

                <label>
                  <span>Sex</span>
                  <select value={profileForm.sex} onChange={updateProfileField('sex')}>
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </label>
              </div>

              {profileError && <div className="player-modal-error">{profileError}</div>}

              <div className="player-modal-actions">
                <button
                  type="button"
                  className="player-modal-cancel"
                  onClick={() => setIsEditingProfile(false)}
                  disabled={profileSaving}
                >
                  Cancel
                </button>

                <button type="submit" className="player-modal-save" disabled={profileSaving}>
                  {profileSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
