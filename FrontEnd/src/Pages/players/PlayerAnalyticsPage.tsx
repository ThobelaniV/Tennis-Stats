import { Link, Navigate, useParams } from 'react-router-dom'
import { Card } from '../../Components/dashboard/Card'
import { StatTile } from '../../Components/dashboard/StatTile'
import { useData } from '../../context/DataContext'
import { computePlayerStats } from '../../utils/playerStats'
import { initials } from '../../utils/initials'
import { fullName } from '../../utils/playerName'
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

      <div className="dashboard-stat-grid">
        <StatTile label="Matches played" value={completedMatches} icon={PulseIcon} />
        <StatTile label="Wins" value={wins} icon={TrophyIcon} />
        <StatTile label="Losses" value={losses} icon={MedalIcon} />
      </div>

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

      <Card>
        <h3 className="heading-icon">
          <TrophyIcon size={18} />
          Win rate
        </h3>
        {completedMatches === 0 ? (
          <p className="empty-state">No completed matches yet for this player.</p>
        ) : (
          <p className="win-rate-value">{Math.round(winRate * 100)}%</p>
        )}
      </Card>
    </div>
  )
}
