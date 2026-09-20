import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { getMatches, type Match } from '../../services/matchService'
import { useData } from '../../context/DataContext'
import { fullName } from '../../utils/playerName'
import { FirstVisitTutorial } from '../../Components/common/FirstVisitTutorial'
import '../notes/CoachNotesPage.css'
import './LiveMatchEntryPage.css'

export default function LiveMatchEntryPage() {
  const { getPlayer } = useData()
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let current = true
    setLoading(true)
    setError('')
    getMatches().then(rows => { if (current) setMatches(rows) })
      .catch(error => { if (current) setError(error instanceof Error ? error.message : 'Unable to load matches.') })
      .finally(() => { if (current) setLoading(false) })
    return () => { current = false }
  }, [retry])

  const live = matches.filter(match => match.status === 'LIVE')
  if (!loading && !error && live.length === 1) {
    return <Navigate to={`/match/${live[0].id}/live`} replace />
  }
  const upcoming = matches.filter(match => match.status === 'SCHEDULED')
  const choices = live.length ? live : upcoming

  return <div className="coach-notes-page">
    <header className="cn-header"><div><h1>Live Match</h1><p>Choose a match to open the scoring page.</p></div></header>
    <FirstVisitTutorial
      pageKey="live-match-entry"
      title="Pick a match to score"
      description="Resume a match already in progress, or open scoring on the next match on your schedule. Nothing to score yet? Create a match first."
      screenshot="/tutorial/live-match-entry.png"
    />
    {loading ? <p role="status">Loading matches…</p> : error ? <section className="cn-panel" role="alert"><p className="cn-error">{error}</p><button onClick={() => setRetry(value => value + 1)}>Retry</button></section> : <section className="cn-panel">
      <h2>{live.length ? 'Resume a live match' : upcoming.length ? 'Choose an upcoming match' : 'No matches ready to score'}</h2>
      {choices.length ? <div className="cn-table-scroll"><table><thead><tr><th>Player</th><th>Opponent</th><th>Date</th><th>Action</th></tr></thead><tbody>{choices.map(match => {
        const player = getPlayer(String(match.player_id))
        return <tr key={match.id}><td>{player ? fullName(player) : `Player #${match.player_id}`}</td><td>{match.opponent_name}</td><td>{match.match_date || 'Not scheduled'}</td><td><Link className="lme-scoring-link" to={`/match/${match.id}/live`}>{live.length ? 'Resume scoring' : 'Open scoring'}</Link></td></tr>
      })}</tbody></table></div> : <p>Create a match before recording points.</p>}
      <div className="cn-actions"><Link className="lme-primary-link" to="/create-match">Create match</Link><Link className="lme-ghost-link" to="/matches">View all matches</Link></div>
    </section>}
  </div>
}
