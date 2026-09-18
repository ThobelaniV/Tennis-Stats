import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Card } from '../../Components/dashboard/Card'
import { StatTile } from '../../Components/dashboard/StatTile'
import { EditableNote } from '../../Components/common/EditableNote'
import { GenderIcon } from '../../Components/common/GenderIcon'
import { FirstVisitTutorial } from '../../Components/common/FirstVisitTutorial'
import PerformanceRadar from '../../Components/analytics/PerformanceRadar'
import PerformanceEvolution from '../../Components/analytics/PerformanceEvolution'
import PageHelp from '../../routes/PageHelp'
import { useData } from '../../context/DataContext'
import { computePlayerStats } from '../../utils/playerStats'
import { computePlayerForm } from '../../utils/playerForm'
import { computePerformanceProfile, computePointStats } from '../../utils/pointStats'
import { initials } from '../../utils/initials'
import { fullName } from '../../utils/playerName'
import { playerBName, teamAName, teamBName } from '../../utils/matchDisplay'
import { opponentHistoryForPlayer, opponentKey } from '../../utils/opponentHistory'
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
import { MedalIcon, NotesIcon, PulseIcon, RacketIcon } from '../../Components/dashboard/icons'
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

  // The roster page talks to the FastAPI backend, so a player opened from there
  // isn't in the local DataContext store yet. Pull the player (and their
  // matches) across so the rest of this page can render unchanged.
  const [hydrationFailed, setHydrationFailed] = useState(false)

  // Falls back to initials if the stored photo can't be loaded.
  const [photoBroken, setPhotoBroken] = useState(false)
  useEffect(() => {
    setPhotoBroken(false)
  }, [player?.photo])

  // Which opponent's games "Recent games" is narrowed to -- resets when the
  // coach navigates to a different player's page.
  const [opponentFilter, setOpponentFilter] = useState('all')
  useEffect(() => {
    setOpponentFilter('all')
  }, [playerId])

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

  const form = computePlayerForm(player.id, matches)

  // Every match this player is part of, most recent first. Create Match always
  // assigns the roster pick to side A and the opponent as a free-text guest, so
  // in practice this player is always A -- but this also covers B in case a
  // roster player is ever selectable as the opponent later.
  const playerMatches = matches
    .filter((m) => m.playerAId === player.id || m.playerBId === player.id)
    .slice()
    .sort((a, b) => (a.playedAt < b.playedAt ? 1 : -1))

  // Every opponent this player has faced, most recently played first, for
  // the "Recent games" filter below -- same history Create Match offers
  // when starting a new match against one of them.
  const opponentHistory = opponentHistoryForPlayer(player.id, matches, getPlayer)
  const visibleMatches =
    opponentFilter === 'all'
      ? playerMatches
      : playerMatches.filter((m) => {
          const identity =
            m.playerAId === player.id ? playerBName(m, getPlayer) : fullName(getPlayer(m.playerAId))
          return opponentKey(identity) === opponentFilter
        })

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
      player.handedness ? { label: 'Handedness', value: player.handedness } : null,
      player.sex
        ? {
            label: 'Sex',
            value: (
              <span className="player-attr-gender">
                <GenderIcon sex={player.sex} size={16} />
                {player.sex}
              </span>
            ),
          }
        : null,
    ] as (Attr | null)[]
  ).filter((a): a is Attr => a !== null)

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>{fullName(player)}</h1>
          <p className="page-subtitle">Player profile</p>
        </div>

        <div className="player-page-actions">
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              setIsEditingProfile((current) => !current)
              setProfileError('')
            }}
          >
            {isEditingProfile ? 'Cancel' : 'Edit profile'}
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

      {/* Profile + form sit side by side, above the stat tiles */}
      <div className="player-hero">
        <Card className="player-profile-card">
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

          {isEditingProfile ? (
            <form className="player-profile-edit-form" onSubmit={saveProfile}>
              <div className="player-profile-edit-header">
                <h2>Edit profile</h2>
              </div>

              <div className="photo-picker-field">
                <label htmlFor="edit-player-photo">Picture</label>

                <label className="photo-picker">
                  {profileForm.photo ? (
                    <img className="photo-picker-preview" src={profileForm.photo} alt="Player preview" />
                  ) : (
                    <span className="photo-picker-placeholder">+</span>
                  )}

                  <input id="edit-player-photo" type="file" accept="image/*" onChange={handleProfilePhotoChange} />
                </label>
              </div>

              <div className="player-profile-edit-grid">
                <div className="form-field">
                  <label htmlFor="edit-player-name">Name</label>
                  <input id="edit-player-name" value={profileForm.name} onChange={updateProfileField('name')} required />
                </div>

                <div className="form-field">
                  <label htmlFor="edit-player-surname">Surname</label>
                  <input id="edit-player-surname" value={profileForm.surname} onChange={updateProfileField('surname')} required />
                </div>

                <div className="form-field">
                  <label htmlFor="edit-player-age">Age</label>
                  <input id="edit-player-age" type="number" min={1} value={profileForm.age} onChange={updateProfileField('age')} required />
                </div>

                <div className="form-field">
                  <label htmlFor="edit-player-handedness">Handedness</label>
                  <select id="edit-player-handedness" value={profileForm.handedness} onChange={updateProfileField('handedness')}>
                    <option value="">Select handedness</option>
                    <option value="Right">Right-handed</option>
                    <option value="Left">Left-handed</option>
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="edit-player-sex">Sex</label>
                  <select id="edit-player-sex" value={profileForm.sex} onChange={updateProfileField('sex')}>
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="edit-player-height">Height (cm)</label>
                  <input id="edit-player-height" type="number" min={1} value={profileForm.height} onChange={updateProfileField('height')} />
                </div>
              </div>

              {profileError && <p className="error-message">{profileError}</p>}

              <div className="player-profile-edit-actions">
                <button type="submit" className="btn-primary" disabled={profileSaving}>
                  {profileSaving ? 'Saving...' : 'Save changes'}
                </button>

                <button type="button" className="btn-ghost" onClick={() => setIsEditingProfile(false)}>
                  Cancel
                </button>
              </div>
            </form>
          ) : (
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
          )}
        </Card>

        <div className="dashboard-stat-grid">
          <StatTile
            label="Matches"
            value={
              <div className="match-ball-summary">
                <div
                  className="match-ball-count"
                  aria-label={
                    form.results.length === 0
                      ? 'No completed matches yet'
                      : `${form.results.filter(Boolean).length} wins in the last ${form.results.length} matches`
                  }
                  title={
                    form.results.length === 0
                      ? 'No completed matches yet'
                      : `${form.results.filter(Boolean).length} wins in the last ${form.results.length} matches`
                  }
                >
                  {form.results.length === 0 ? (
                    <span className="match-ball-empty">—</span>
                  ) : (
                    form.results.map((won, index) => (
                      <span
                        key={index}
                        className={`match-ball ${won ? 'match-ball-win' : 'match-ball-loss'}`}
                        aria-hidden="true"
                      />
                    ))
                  )}
                </div>
                <span className="match-ball-win-rate">
                  Win rate: {completedMatches === 0 ? '—' : `${Math.round(winRate * 100)}%`}
                </span>
                <span className="match-ball-matches-played">
                  Matches played: {playerMatches.length}
                </span>
              </div>
            }
            icon={PulseIcon}
          />
        </div>
      </div>

      <PerformanceEvolution points={evolutionPoints} />

      {/* Performance shape and recent games sit side by side */}
      <div className="player-analytics-row">

      <PerformanceRadar metrics={radarMetrics} />

      {/* Recent games: opponent, result, score, plus when/where it was played */}
      <Card>
        <div className="help-head">
          <h3 className="heading-icon">
            <MedalIcon size={18} />
            Recent games
          </h3>

          {opponentHistory.length > 0 && (
            <select
              className="opponent-filter-select"
              value={opponentFilter}
              onChange={(e) => setOpponentFilter(e.target.value)}
              aria-label="Filter recent games by opponent"
            >
              <option value="all">All opponents</option>
              {opponentHistory.map((entry) => (
                <option key={entry.key} value={entry.key}>
                  {entry.name} ({entry.matchCount})
                </option>
              ))}
            </select>
          )}
        </div>

        {playerMatches.length === 0 ? (
          <p className="empty-state">No matches recorded yet for this player.</p>
        ) : visibleMatches.length === 0 ? (
          <p className="empty-state">No matches recorded against this opponent yet.</p>
        ) : (
          <ul className="recent-games-list">
            {visibleMatches.map((m) => {
              const isPlayerA = m.playerAId === player.id
              // teamAName/teamBName fold in each side's doubles partner (e.g.
              // "Novak Djokovic / Daniil Medvedev") when the match is Doubles.
              const opponentName = isPlayerA ? teamBName(m, getPlayer) : teamAName(m, getPlayer)
              const myPartnerName = isPlayerA ? m.partnerName : m.opponentPartnerName
              const isCompleted = m.status === 'completed'
              const isUpcoming = m.status === 'upcoming'
              const won = isCompleted && m.state.winner === (isPlayerA ? 'A' : 'B')
              const resultLabel = isCompleted ? (won ? 'Win' : 'Loss') : isUpcoming ? 'Upcoming' : 'Live'
              const resultClass = isCompleted
                ? won
                  ? 'tag tag-win'
                  : 'tag tag-loss'
                : isUpcoming
                  ? 'tag tag-upcoming'
                  : 'tag tag-live'

              // A completed game goes straight to its analytics -- not the
              // bare "match complete" summary screen (/matches/:id, which is
              // LiveMatchPage's completed branch). A live match still resumes
              // live scoring there.
              const gameLink = isCompleted ? `/analytics/${m.id}` : `/matches/${m.id}`

              return (
                <li key={m.id}>
                  <Link to={gameLink} className="game-row">
                    <div className="game-main">
                      <span className={resultClass}>{resultLabel}</span>
                      <span className="game-opponent">vs {opponentName}</span>
                      <span className="game-score">{formatMatchScore(m.state)}</span>
                    </div>
                    <div className="game-meta">
                      {m.format === 'Doubles' && myPartnerName && <span>with {myPartnerName}</span>}
                      <span>{new Date(m.playedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span>
                      <span>{m.location || 'Location not set'}</span>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      </div>

      {/* On the court: averages derived from aces/double faults recorded during live
          scoring across all of this player's matches -- real computed averages,
          not placeholder numbers. */}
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

      <EditableNote
        title="Suggested training"
        icon={RacketIcon}
        value={trainingRow?.description ?? ''}
        placeholder="No training notes yet. Click Edit to add some."
        bulleted
        onSave={saveTraining}
      />

      <EditableNote
        title="Coach note"
        icon={NotesIcon}
        value={coachNoteRow?.note ?? ''}
        placeholder="No notes yet. Click Edit to add one."
        onSave={saveCoachNote}
      />
    </div>
  )
}
