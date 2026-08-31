import { Link } from 'react-router-dom'
import { Card } from '../../Components/dashboard/Card'
import { StatTile } from '../../Components/dashboard/StatTile'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { computePlayerStats, rankByPerformance } from '../../utils/playerStats'
import { formatMatchScore } from '../../utils/tennisScoring'
import { teamAName, teamBName } from '../../utils/matchDisplay'
// Player.name only holds the first name (surname is separate), so every player
// display name below goes through fullName() rather than reading .name directly.
import { fullName } from '../../utils/playerName'
import { CalendarIcon, MedalIcon, PlayersIcon, PulseIcon, TrophyIcon } from '../../Components/dashboard/icons'
import './DashboardPage.css'

export function DashboardPage() {
  // Signed-in coach (for the greeting) and the shared player/match store.
  const { user } = useAuth()
  const { players, matches, getPlayer } = useData()

  // Split matches by status for the dashboard tiles and the match lists below.
  const upcoming = matches.filter((m) => m.status === 'upcoming')
  const inProgress = matches.filter((m) => m.status === 'in_progress')
  const completed = matches.filter((m) => m.status === 'completed')

  const playerStats = computePlayerStats(players, matches)

  // Rank players by win rate and only show ones who've actually finished a match,
  // so new/winless players don't clutter the leaderboard.
  const topPerformers = rankByPerformance(playerStats)
    .filter((s) => s.completedMatches > 0)
    .slice(0, 3)

  // Coach's overall win rate: every player's wins and completed matches added
  // together, not an average of each player's individual win rate.
  const totalWins = playerStats.reduce((sum, s) => sum + s.wins, 0)
  const totalCompleted = playerStats.reduce((sum, s) => sum + s.completedMatches, 0)
  const overallWinRate = totalCompleted > 0 ? Math.round((totalWins / totalCompleted) * 100) : 0

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Welcome back, {user?.name.split(' ')[0]}</h1>
          <p className="page-subtitle">Here's what's happening across your matches.</p>
        </div>
        <Link className="btn-primary" to="/match/new">
          + New Match
        </Link>
      </header>

      {/* Top-level counts; clicking "Players" jumps to the roster page */}
      <div className="dashboard-stat-grid">
        <StatTile label="Players" value={players.length} to="/players" icon={PlayersIcon} />
        <StatTile label="Overall win rate" value={totalCompleted === 0 ? '—' : `${overallWinRate}%`} icon={TrophyIcon} />
        <StatTile label="Matches completed" value={completed.length} icon={MedalIcon} />
        <StatTile label="Upcoming matches" value={upcoming.length} icon={CalendarIcon} />
      </div>

      {/* Leaderboard: top 5 players by win rate, linking through to their profile */}
      <Card>
        <h3 className="heading-icon">
          <TrophyIcon size={18} />
          Top performers
        </h3>
        {topPerformers.length === 0 && (
          <p className="empty-state">Complete a match to see your top performing players here.</p>
        )}
        <ol className="performer-list">
          {topPerformers.map((s, i) => {
            const nextMatch = matches.find(
              (m) =>
                m.status === 'upcoming' &&
                (m.playerAId === s.player.id || (m.playerBId && m.playerBId === s.player.id)),
            )

            const nextOpponent = nextMatch
              ? nextMatch.playerAId === s.player.id
                ? teamBName(nextMatch, getPlayer)
                : teamAName(nextMatch, getPlayer)
              : 'No upcoming match'

            const nextMatchDate = nextMatch?.playedAt ? new Date(nextMatch.playedAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
            }) : 'TBD'

            return (
              <li key={s.player.id}>
                <Link to={`/players/${s.player.id}`} className="performer-row">
                  <span className="performer-rank">#{i + 1}</span>

                  <div className="performer-main">
                    <span className="performer-name">{fullName(s.player)}</span>
                  </div>

                  <div className="performer-side">
                    <div className="performer-metrics">
                      <span>{s.wins}W</span>
                      <span>{s.losses}L</span>
                      <span>{Math.round(s.winRate * 100)}% win rate</span>
                    </div>
                    <div className="performer-next-match">
                      Next match: {nextOpponent} {nextMatch ? `• ${nextMatchDate}` : ''}
                    </div>
                  </div>
                </Link>
              </li>
            )
          })}
        </ol>
      </Card>

      {/* Matches still being scored live, linking to the live scoring page */}
      <Card>
        <h3 className="heading-icon">
          <PulseIcon size={18} />
          In progress
        </h3>
        {inProgress.length === 0 && <p className="empty-state">No live matches. Start one to see it here.</p>}
        <ul className="match-list">
          {inProgress.map((m) => {
            const setsWonA = m.state.sets.filter((set) => set.a > set.b).length
            const setsWonB = m.state.sets.filter((set) => set.b > set.a).length
            const currentScore = m.state.sets.length > 0 ? formatMatchScore(m.state) : '0-0'

            return (
              <li key={m.id}>
                <Link to={`/match/${m.id}/live`} className="match-item-main">
                  {/* teamAName/teamBName resolve the roster player (or guest name) plus
                      their doubles partner, when the match is Doubles */}
                  <span className="match-item-player">{teamAName(m, getPlayer)}</span>
                  <span className="match-item-vs">vs</span>
                  <span className="match-item-opponent">{teamBName(m, getPlayer)}</span>
                </Link>

                <div className="match-item-meta">
                  <span className="match-item-score">{currentScore}</span>
                  <span className="match-item-sets">Sets won: {setsWonA}-{setsWonB}</span>
                </div>

                <span className="tag tag-live">Live</span>
              </li>
            )
          })}
        </ul>
      </Card>

      {/* Finished matches, most recent first, as small square result cards */}
      <Card>
        <h3 className="heading-icon">
          <MedalIcon size={18} />
          Recent results
        </h3>
        {completed.length === 0 && <p className="empty-state">Completed matches will show up here.</p>}
        <div className="recent-match-grid">
          {completed
            .slice()
            .reverse()
            .map((m) => {
              // A match's playerAId is always the roster player being tracked, so "won"
              // here means our player (side A) won.
              const won = m.state.winner === 'A'
              return (
                <Link key={m.id} to={`/analytics/${m.id}`} className="recent-match-card">
                  <div className="recent-match-players">
                    <span className="recent-match-player">{teamAName(m, getPlayer)}</span>
                    <span className="recent-match-vs">vs</span>
                    <span className="recent-match-opponent">{teamBName(m, getPlayer)}</span>
                  </div>
                  <div className="recent-match-score">{formatMatchScore(m.state)}</div>
                  <span className={won ? 'tag tag-win' : 'tag tag-loss'}>{won ? 'WIN' : 'LOSS'}</span>
                </Link>
              )
            })}
        </div>
      </Card>
    </div>
  )
}
