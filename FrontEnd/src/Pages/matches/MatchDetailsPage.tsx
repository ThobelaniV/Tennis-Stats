import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getMatch, type Match } from '../../services/matchService'
import { getPlayer, type Player } from '../../services/playerService'
import { getMatchAnalytics, type MatchAnalytics } from '../../services/analyticsService'
import { getMatchNotes, type CoachNote } from '../../services/noteService'
import { getPlayerTrainingFocus, type TrainingFocusItem } from '../../services/trainingFocusService'
import PageHelp from '../../routes/PageHelp'
import { FirstVisitTutorial } from '../../Components/common/FirstVisitTutorial'
import '../notes/CoachNotesPage.css'
import './MatchDetailsPage.css'

type Tab = 'Summary' | 'Set by Set' | 'Statistics' | 'Point Timeline' | 'Notes' | 'Training Focus'
const tabs: Tab[] = ['Summary', 'Set by Set', 'Statistics', 'Point Timeline', 'Notes', 'Training Focus']
const errorText = (error: unknown) => error instanceof Error ? error.message : 'Unable to load this information.'

export default function MatchDetailsPage() {
  const { matchId } = useParams()
  const [match, setMatch] = useState<Match | null>(null)
  const [player, setPlayer] = useState<Player | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [tab, setTab] = useState<Tab>('Summary')
  const [stats, setStats] = useState<MatchAnalytics | null>(null)
  const [notes, setNotes] = useState<CoachNote[]>([])
  const [focus, setFocus] = useState<TrainingFocusItem[]>([])
  const [sectionErrors, setSectionErrors] = useState<Record<string, string>>({})
  const [detailsLoading, setDetailsLoading] = useState(true)

  useEffect(() => {
    let current = true
    setLoading(true); setError(''); setMatch(null); setPlayer(null)
    setStats(null); setNotes([]); setFocus([]); setSectionErrors({}); setDetailsLoading(true); setTab('Summary')
    async function load() {
      try {
        if (!matchId || !/^\d+$/.test(matchId) || !Number.isSafeInteger(Number(matchId)) || Number(matchId) < 1) throw new Error('Invalid match address.')
        const game = await getMatch(Number(matchId))
        if (!current) return
        setMatch(game); setLoading(false)
        if (game.status !== 'COMPLETED') return
        const results = await Promise.allSettled([getPlayer(game.player_id), getMatchAnalytics(game.id), getMatchNotes(game.id), getPlayerTrainingFocus(game.player_id)])
        if (!current) return
        const [roster, analytics, matchNotes, training] = results
        const errors: Record<string, string> = {}
        if (roster.status === 'fulfilled') setPlayer(roster.value); else errors.player = errorText(roster.reason)
        if (analytics.status === 'fulfilled') setStats(analytics.value); else errors.stats = errorText(analytics.reason)
        if (matchNotes.status === 'fulfilled') setNotes(matchNotes.value); else errors.notes = errorText(matchNotes.reason)
        if (training.status === 'fulfilled') setFocus(training.value.filter(item => item.match_id === game.id)); else errors.focus = errorText(training.reason)
        setSectionErrors(errors)
      } catch (error) { if (current) setError(errorText(error)) }
      finally { if (current) { setLoading(false); setDetailsLoading(false) } }
    }
    void load()
    return () => { current = false }
  }, [matchId, retry])

  const reload = () => setRetry(value => value + 1)
  if (loading) return <div className="coach-notes-page" role="status">Loading match details…</div>
  if (error || !match) return <div className="coach-notes-page"><h1>Match unavailable</h1><p role="alert">{error || 'This match could not be found.'}</p><div className="cn-actions"><button onClick={reload}>Retry</button><Link to="/matches">Back to Matches</Link></div></div>
  if (match.status !== 'COMPLETED') return <Navigate to={`/match/${match.id}/live`} replace />

  const name = player ? `${player.first_name} ${player.last_name}` : `Player #${match.player_id}`
  const playerTeam = match.match_type === 'Doubles' && match.partner_name ? `${name} / ${match.partner_name}` : name
  const opponentTeam = match.match_type === 'Doubles' && match.opponent_partner_name ? `${match.opponent_name} / ${match.opponent_partner_name}` : match.opponent_name
  const sets = match.live_state?.sets ?? []
  const result = match.live_state?.winner === 'A' ? 'Won' : match.live_state?.winner === 'B' ? 'Lost' : 'Result not recorded'
  const points = match.live_state?.point_log ?? []
  const metricRows = stats ? [
    ['Recorded points', stats.total_points], ['Aces', stats.aces], ['Double faults', stats.double_faults],
    ['1st serve in', `${stats.first_serve_percentage}%`], ['1st serve points won', `${stats.first_serve_points_won_percentage}%`],
    ['2nd serve points won', `${stats.second_serve_points_won_percentage}%`], ['Rally win rate', `${stats.rally_win_percentage}%`], ['Average rally length', stats.average_rally_length],
  ] : []
  const failure = (key: string) => <div role="alert"><p className="cn-error">{sectionErrors[key]}</p><button onClick={reload}>Retry</button></div>
  const setTable = <section className="cn-panel"><h2>Set scores</h2>{sets.length ? <div className="cn-table-scroll"><table><thead><tr><th>Set</th><th>{playerTeam}</th><th>{opponentTeam}</th></tr></thead><tbody>{sets.map((set, index) => <tr key={index}><th scope="row">Set {index + 1}</th><td>{set.a}</td><td>{set.b}</td></tr>)}</tbody></table></div> : <p>No set scores recorded.</p>}</section>
  const statistics = <section className="cn-panel"><h2>Match statistics</h2><p>Statistics returned by the match analytics API.</p>{detailsLoading ? <p role="status">Loading statistics…</p> : sectionErrors.stats ? failure('stats') : stats ? <><dl className="md-stat-list">{metricRows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>{stats.total_points === 0 && <p>No point records are available for this match.</p>}</> : <p>No statistics available.</p>}</section>

  return <div className="coach-notes-page match-details-page">
    <header className="cn-header"><div><Link to="/matches">← Back to Matches</Link><h1>Match Details</h1><p>{match.match_date || 'Date not recorded'} · {match.court_surface} · {match.match_type}{match.location ? ` · ${match.location}` : ''}</p></div><PageHelp /></header>
    <FirstVisitTutorial
      pageKey="match-details"
      title="Everything about one match"
      description="Set scores, serve and rally statistics, the full point-by-point timeline, plus any coach notes and training focus linked to this match -- split across tabs."
      screenshot="/tutorial/match-details.png"
    />
    <section className="cn-panel md-result" aria-label="Match result"><div className="md-player">{player?.photo && <img src={player.photo} alt="" />}<div><Link to={`/players/${match.player_id}`}>{playerTeam}</Link><span>Your player</span></div></div><div className="md-score"><span className={`md-result-badge ${result === 'Won' ? 'md-won' : ''}`}>{result}</span><strong>{sets.length ? sets.map(set => `${set.a}–${set.b}`).join(', ') : 'Score unavailable'}</strong></div><div className="md-player"><div><strong>{opponentTeam}</strong><span>Opponent</span></div></div></section>
    {sectionErrors.player && failure('player')}
    <div className="cn-actions md-links"><Link to={`/analytics/${match.id}`}>View full analytics</Link><Link to="/notes">Manage coach notes</Link></div>
    <div className="md-tabs" role="group" aria-label="Match details sections">{tabs.map(value => <button key={value} aria-pressed={tab === value} onClick={() => setTab(value)}>{value}</button>)}</div>
    {tab === 'Summary' && <><section className="cn-panel"><h2>Match summary</h2><p>{playerTeam} played {opponentTeam} on {match.court_surface.toLowerCase()}. {result === 'Won' ? 'Your player won the match.' : result === 'Lost' ? 'Your player lost the match.' : 'The match is completed, but no winner was recorded.'}</p></section><div className="md-summary-grid">{statistics}{setTable}</div></>}
    {tab === 'Set by Set' && setTable}
    {tab === 'Statistics' && statistics}
    {tab === 'Point Timeline' && <section className="cn-panel"><h2>Recorded point sequence</h2><p>Saved live point log, in recording order.</p>{points.length ? <ol className="md-timeline">{points.map((point, index) => <li key={index}><strong>Point {index + 1}</strong><span>Server: {point.server === 'A' ? playerTeam : point.server === 'B' ? opponentTeam : 'Not recorded'}</span><span>{point.serveOutcome.replace(/_/g, ' ')}{point.rallyOutcome ? ` · Rally ${point.rallyOutcome.toLowerCase()} (server)` : ''}{point.rallyLength != null ? ` · ${point.rallyLength} shots` : ''}</span></li>)}</ol> : <p>No point sequence saved for this match.</p>}</section>}
    {tab === 'Notes' && <section className="cn-panel"><h2>Match notes</h2>{detailsLoading ? <p role="status">Loading notes…</p> : sectionErrors.notes ? failure('notes') : notes.length ? notes.map(note => <article className="md-note" key={note.id}><strong>{note.category || 'Coach note'}</strong><p>{note.note}</p></article>) : <p>No notes saved for this match.</p>}<Link to="/notes">Add or edit coach notes</Link></section>}
    {tab === 'Training Focus' && <section className="cn-panel"><h2>Training from this match</h2>{detailsLoading ? <p role="status">Loading training focus…</p> : sectionErrors.focus ? failure('focus') : focus.length ? focus.map(item => <article className="md-note" key={item.id}><strong>{item.title} · {item.completed ? 'Completed' : 'Current'}</strong><p>{item.description || 'No plan added yet.'}</p></article>) : <p>No training focus linked to this match.</p>}<Link to="/training-focus">Manage training focus</Link></section>}
  </div>
}
