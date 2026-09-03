import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Card } from '../../Components/dashboard/Card'
import { StatTile } from '../../Components/dashboard/StatTile'
import { EditableNote } from '../../Components/common/EditableNote'
import { FormResultChip } from '../../Components/common/FormResultChip'
import { GenderIcon } from '../../Components/common/GenderIcon'
import PerformanceRadar from '../../Components/analytics/PerformanceRadar'
import { useData } from '../../context/DataContext'
import { computePlayerStats } from '../../utils/playerStats'
import { computePlayerForm } from '../../utils/playerForm'
import { computePointStats } from '../../utils/pointStats'
import { initials } from '../../utils/initials'
import { fullName } from '../../utils/playerName'
import { teamAName, teamBName } from '../../utils/matchDisplay'
import { formatMatchScore } from '../../utils/tennisScoring'
import { adaptBackendMatch, adaptBackendPlayer } from '../../utils/backendMatch'
import { getPlayer as getPlayerApi } from '../../services/playerService'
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
import { MedalIcon, NotesIcon, PulseIcon, RacketIcon, TrophyIcon } from '../../Components/dashboard/icons'
import './PlayerAnalyticsPage.css'

// Markers so the single player-level "Suggested training" / "Coach note" rows
// stay identifiable if per-match / list features are added later.
const TRAINING_TITLE = 'Suggested training'
const COACH_NOTE_CATEGORY = 'general'

export function PlayerAnalyticsPage() {
  const { playerId } = useParams<{ playerId: string }>()
  const { players, matches, getPlayer, upsertPlayer, upsertMatch } = useData()
  const player = playerId ? getPlayer(playerId) : undefined

  // The roster page talks to the FastAPI backend, so a player opened from there
  // isn't in the local DataContext store yet. Pull the player (and their
  // matches) across once so the rest of this page can render unchanged.
  const hydratedFor = useRef<string | null>(null)
  const [hydrationFailed, setHydrationFailed] = useState(false)

  // Falls back to initials if the stored photo can't be loaded.
  const [photoBroken, setPhotoBroken] = useState(false)
  useEffect(() => {
    setPhotoBroken(false)
  }, [player?.photo])

  useEffect(() => {
    if (!playerId || player) return
    if (hydratedFor.current === playerId) return
    hydratedFor.current = playerId

    ;(async () => {
      try {
        const [backendPlayer, backendMatches] = await Promise.all([
          getPlayerApi(Number(playerId)),
          getMatchesApi(),
        ])

        upsertPlayer(adaptBackendPlayer(backendPlayer))

        backendMatches
          .filter((m) => m.player_id === Number(playerId))
          .forEach((m) => upsertMatch(adaptBackendMatch(m)))
      } catch (err) {
        console.error('Failed to load player analytics:', err)
        hydratedFor.current = null
        setHydrationFailed(true)
      }
    })()
  }, [playerId, player, upsertPlayer, upsertMatch])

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
  const wins = stats?.wins ?? 0
  const losses = stats?.losses ?? 0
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
    { label: '1st Serve %', value: pointStats.firstServePercentage },
    { label: '1st Serve Won %', value: pointStats.firstServePointsWonPercentage },
    { label: '2nd Serve Won %', value: pointStats.secondServePointsWonPercentage },
    { label: 'Rally Win %', value: pointStats.rallyWinPercentage },
    { label: 'Games Won %', value: gamesWonPercentage },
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
          <p className="page-subtitle">Player analytics</p>
        </div>
        <Link className="btn-ghost" to="/players">
          Back to roster
        </Link>
      </header>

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

        <Card className="player-form-card">
          <h3 className="heading-icon">
            <PulseIcon size={18} />
            Form Guide
          </h3>

          <p className="player-form-label" data-tone={form.tone}>
            {form.label}
          </p>
          <p className="player-form-desc">{form.description}</p>

          {form.results.length > 0 ? (
            <div className="player-form-strip" aria-label="Recent results, oldest to most recent">
              {form.results.map((won, i) => (
                <FormResultChip key={i} result={won ? "W" : "L"} size={32} />
              ))}
            </div>
          ) : (
            <p className="empty-state">No completed matches in the record yet.</p>
          )}
        </Card>
      </div>

      {/* Win rate sits in the same row as the match counts rather than its own card */}
      <div className="dashboard-stat-grid player-stat-grid">
        <StatTile label="Matches played" value={completedMatches} icon={PulseIcon} />
        <StatTile label="Wins" value={wins} icon={TrophyIcon} />
        <StatTile label="Losses" value={losses} icon={MedalIcon} />
        <StatTile
          label="Win rate"
          value={completedMatches === 0 ? '—' : `${Math.round(winRate * 100)}%`}
          icon={TrophyIcon}
        />
      </div>

      {/* Performance shape and recent games sit side by side */}
      <div className="player-analytics-row">

      <PerformanceRadar metrics={radarMetrics} />

      {/* Recent games: opponent, result, score, plus when/where it was played */}
      <Card>
        <h3 className="heading-icon">
          <MedalIcon size={18} />
          Recent games
        </h3>
        {playerMatches.length === 0 ? (
          <p className="empty-state">No matches recorded yet for this player.</p>
        ) : (
          <ul className="recent-games-list">
            {playerMatches.map((m) => {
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

              return (
                <li key={m.id}>
                  {/* /matches/:id resolves to LiveMatchPage, which shows either the live
                      scoring screen or a completed-match summary depending on status. */}
                  <Link to={`/matches/${m.id}`} className="game-row">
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
