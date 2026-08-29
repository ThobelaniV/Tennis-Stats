import { useState, type ComponentType } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Card } from '../../Components/dashboard/Card'
import { StatTile } from '../../Components/dashboard/StatTile'
import { useData } from '../../context/DataContext'
import { computePlayerStats } from '../../utils/playerStats'
import { initials } from '../../utils/initials'
import { fullName } from '../../utils/playerName'
import { teamAName, teamBName } from '../../utils/matchDisplay'
import { formatMatchScore } from '../../utils/tennisScoring'
import { MedalIcon, NotesIcon, PulseIcon, RacketIcon, TrophyIcon, type IconProps } from '../../Components/dashboard/icons'
import './PlayerAnalyticsPage.css'

// Shared editable-text block used for both Suggested Training and Coach Note:
// shows the saved text (or a placeholder) with an Edit button that swaps in a
// textarea + Save/Cancel. `bulleted` renders each non-empty line as a list item
// instead of one paragraph, for the training-notes case.
function EditableNote({
  title,
  icon: Icon,
  value,
  placeholder,
  bulleted,
  onSave,
}: {
  title: string
  icon: ComponentType<IconProps>
  value: string
  placeholder: string
  bulleted?: boolean
  onSave: (value: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)

  const startEditing = () => {
    setDraft(value)
    setEditing(true)
  }

  const save = () => {
    onSave(draft.trim())
    setEditing(false)
  }

  const lines = value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  return (
    <Card>
      <div className="note-card-header">
        <h3 className="heading-icon">
          <Icon size={18} />
          {title}
        </h3>
        {!editing && (
          <button className="btn-ghost" onClick={startEditing}>
            Edit
          </button>
        )}
      </div>

      {editing ? (
        <>
          <textarea
            className="note-textarea"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={placeholder}
            rows={4}
          />
          <div className="note-actions">
            <button className="btn-ghost" onClick={() => setEditing(false)}>
              Cancel
            </button>
            <button className="btn-primary" onClick={save}>
              Save
            </button>
          </div>
        </>
      ) : lines.length === 0 ? (
        <p className="empty-state">{placeholder}</p>
      ) : bulleted ? (
        <ul className="note-bullets">
          {lines.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      ) : (
        <p className="note-text">{value}</p>
      )}
    </Card>
  )
}

export function PlayerAnalyticsPage() {
  const { playerId } = useParams<{ playerId: string }>()
  const { players, matches, getPlayer, updatePlayer } = useData()
  const player = playerId ? getPlayer(playerId) : undefined

  // Bad/stale link (e.g. a removed player) — bounce back to the roster instead of crashing.
  if (!player) {
    return <Navigate to="/players" replace />
  }

  // Reuse the same win/loss computation the Dashboard leaderboard uses, then pick
  // out this one player's row.
  const stats = computePlayerStats(players, matches).find((s) => s.player.id === player.id)
  const wins = stats?.wins ?? 0
  const losses = stats?.losses ?? 0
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

  return (
    <div className="page">
      <header className="page-header">
        <div className="player-header">
          {/* Profile picture set on the Players page; falls back to initials if none was uploaded */}
          <span className="avatar avatar-lg">
            {player.photo ? <img src={player.photo} alt="" /> : <span>{initials(fullName(player))}</span>}
          </span>
          <div>
            <h1>{fullName(player)}</h1>
            <p className="page-subtitle">Player analytics</p>
          </div>
        </div>
        <Link className="btn-ghost" to="/players">
          Back to roster
        </Link>
      </header>

      {/* Profile details captured on the Players page; only rendered when at least one is set */}
      {(player.age || player.height || player.handedness || player.sex) && (
        <Card>
          <h3 className="heading-icon">Profile</h3>
          <dl className="profile-details">
            {player.age && (
              <div>
                <dt>Age</dt>
                <dd>{player.age}</dd>
              </div>
            )}
            {player.height && (
              <div>
                <dt>Height</dt>
                <dd>{player.height} cm</dd>
              </div>
            )}
            {player.handedness && (
              <div>
                <dt>Handedness</dt>
                <dd>{player.handedness}</dd>
              </div>
            )}
            {player.sex && (
              <div>
                <dt>Sex</dt>
                <dd>{player.sex}</dd>
              </div>
            )}
          </dl>
        </Card>
      )}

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

      {/* On the court: averages derived from aces/double faults recorded during live
          scoring across all of this player's matches. More can be added here as more
          per-point detail gets tracked (e.g. rally win %) -- everything here is a
          real computed average, not a placeholder number. */}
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
        value={player.suggestedTraining ?? ''}
        placeholder="No training notes yet. Click Edit to add some."
        bulleted
        onSave={(value) => updatePlayer(player.id, { suggestedTraining: value || undefined })}
      />

      <EditableNote
        title="Coach note"
        icon={NotesIcon}
        value={player.coachNote ?? ''}
        placeholder="No notes yet. Click Edit to add one."
        onSave={(value) => updatePlayer(player.id, { coachNote: value || undefined })}
      />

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
  )
}
