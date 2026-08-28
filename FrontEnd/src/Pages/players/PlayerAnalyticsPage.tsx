import { Link, Navigate, useParams } from 'react-router-dom'
import { Card } from '../../Components/dashboard/Card'
import { StatTile } from '../../Components/dashboard/StatTile'
import { useData } from '../../context/DataContext'
import { computePlayerStats } from '../../utils/playerStats'
import { initials } from '../../utils/initials'
import { fullName } from '../../utils/playerName'
import { playerBName } from '../../utils/matchDisplay'
import { formatMatchScore } from '../../utils/tennisScoring'
import { MedalIcon, PulseIcon, TrophyIcon } from '../../Components/dashboard/icons'
import './PlayerAnalyticsPage.css'

export function PlayerAnalyticsPage() {
  const { playerId } = useParams<{ playerId: string }>()
  const { players, matches, getPlayer } = useData()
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
              const opponentName = isPlayerA ? playerBName(m, getPlayer) : fullName(getPlayer(m.playerAId))
              const isCompleted = m.status === 'completed'
              const won = isCompleted && m.state.winner === (isPlayerA ? 'A' : 'B')
              const resultLabel = isCompleted ? (won ? 'Win' : 'Loss') : 'Live'
              const resultClass = isCompleted ? (won ? 'tag tag-win' : 'tag tag-loss') : 'tag tag-live'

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
