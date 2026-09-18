import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PerformanceRadar from '../../Components/analytics/PerformanceRadar'
import { NotesIcon } from '../../Components/dashboard/icons'
import { EditableNote } from '../../Components/common/EditableNote'
import PageHelp from '../../routes/PageHelp'
import { FirstVisitTutorial } from '../../Components/common/FirstVisitTutorial'
import { useData } from '../../context/DataContext'
import { getMatches } from '../../services/matchService'
import { getPlayers } from '../../services/playerService'
import { adaptBackendMatch, adaptBackendPlayer } from '../../utils/backendMatch'
import { computePerformanceProfile, computePointStats, type PointStats } from '../../utils/pointStats'
import { fullName } from '../../utils/playerName'
import { playerBName, teamAName, teamBName } from '../../utils/matchDisplay'
import { opponentHistoryForPlayer, opponentKey } from '../../utils/opponentHistory'
import './AnalyticsPage.css'

type Point = { serveOutcome: string; rallyOutcome?: string; rallyLength?: number }
type ChartPoint = { winners: number; errors: number; net: number }

function ChartTitle({ title, detail }: { title: string; detail?: string }) {
  const icons: Record<string, string> = {
    'Performance Over Time': '📈',
    'Rally Length Distribution': '🔢',
    'Points Won by Shot Type': '🔥',
    'Shot Outcome Breakdown': '📊',
    'Shot Direction Heat Map': '🎯',
  }
  return <div className="chart-title-row"><div><h2>{icons[title] ? `${icons[title]} ${title}` : title}</h2>{detail && <p>{detail}</p>}</div></div>
}

function PerformanceLineChart({ points }: { points: ChartPoint[] }) {
  const width = 640
  const height = 220
  const max = Math.max(4, ...points.flatMap((point) => [point.winners, point.errors, Math.abs(point.net)]))
  const x = (index: number) => (index / Math.max(1, points.length - 1)) * (width - 40) + 20
  const y = (value: number) => height - 26 - ((value + max) / (max * 2)) * (height - 48)
  const line = (key: keyof ChartPoint) => points.map((point, index) => `${x(index)},${y(point[key])}`).join(' ')
  return <div className="line-chart-wrap"><svg className="line-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Performance over time line chart">
    {[0, 1, 2, 3, 4].map((tick) => { const value = max - (tick * max * 2) / 4; return <line key={tick} className="chart-grid-line" x1="20" x2={width - 20} y1={y(value)} y2={y(value)} /> })}
    <line className="chart-zero-line" x1="20" x2={width - 20} y1={y(0)} y2={y(0)} />
    <polyline className="chart-line chart-line-winners" points={line('winners')} /><polyline className="chart-line chart-line-errors" points={line('errors')} /><polyline className="chart-line chart-line-net" points={line('net')} />
  </svg><div className="chart-legend"><span><i className="legend-dot legend-winners" /> Winners</span><span><i className="legend-dot legend-errors" /> Errors</span><span><i className="legend-dot legend-net" /> Net points won</span></div></div>
}

function HorizontalBars({ items, color = 'purple' }: { items: { label: string; value: number }[]; color?: 'purple' | 'green' }) {
  return <div className="horizontal-bars">{items.map((item) => <div className="bar-row" key={item.label}><span>{item.label}</span><div className="bar-track"><div className={`bar-fill bar-fill-${color}`} style={{ width: `${Math.min(100, item.value)}%` }} /></div><strong>{item.value}%</strong></div>)}</div>
}

function OutcomeDonut({ values }: { values: { label: string; value: number; color: string }[] }) {
  const total = values.reduce((sum, item) => sum + item.value, 0) || 1
  let offset = 0
  const gradient = values.map((item) => { const start = offset; offset += (item.value / total) * 360; return `${item.color} ${start}deg ${offset}deg` }).join(', ')
  return <div className="donut-layout"><div className="donut" style={{ background: `conic-gradient(${gradient})` }}><div className="donut-hole"><strong>{total}</strong><span>points</span></div></div><div className="donut-legend">{values.map((item) => <span key={item.label}><i style={{ background: item.color }} />{item.label}<strong>{item.value}</strong></span>)}</div></div>
}

function ShotHeatMap({ side }: { side: 'Forehand' | 'Backhand' }) {
  const cells = side === 'Forehand' ? [28, 44, 72, 82, 54, 34, 20, 38, 66, 92, 70, 30] : [20, 36, 60, 46, 80, 52, 24, 30, 68, 74, 56, 26]
  return <div className="court-card"><div className="court-label">{side}</div><div className="tennis-court" aria-label={`${side} shot direction heat map`}><div className="court-service-line" /><div className="court-net" /><div className="court-cells">{cells.map((value, index) => <span key={index} style={{ opacity: 0.18 + value / 125 }} />)}</div></div></div>
}

function asPointStats(points: Point[]): PointStats {
  return computePointStats(points.map((point) => ({ ...point, serveOutcome: point.serveOutcome as any })))
}

export default function AnalyticsPage() {
  const navigate = useNavigate()
  const { matchId } = useParams<{ matchId?: string }>()
  const { players, matches, getPlayer, upsertPlayer, upsertMatch } = useData()
  const [selectedPlayerId, setSelectedPlayerId] = useState('')
  const [period, setPeriod] = useState<'5' | '10' | 'all'>('5')
  const [opponentFilter, setOpponentFilter] = useState('all')
  const [note, setNote] = useState('')
  const [fetching, setFetching] = useState(true)

  // Refetch on every visit rather than only when the shared store happens to
  // be empty -- a match or player created elsewhere (CreateMatchPage,
  // PlayerSetupPage) has usually already populated DataContext by the time
  // someone reaches Analytics, so the old "only fetch if empty" guard almost
  // never fired and analytics could go stale until a full page reload.
  useEffect(() => {
    setFetching(true)
    Promise.all([getPlayers(), getMatches()]).then(([backendPlayers, backendMatches]) => {
      backendPlayers.forEach((player) => upsertPlayer(adaptBackendPlayer(player)))
      backendMatches.forEach((match) => upsertMatch(adaptBackendMatch(match)))
    }).catch(() => undefined).finally(() => setFetching(false))
  }, [upsertMatch, upsertPlayer])

  useEffect(() => {
    if (!selectedPlayerId && players[0]) setSelectedPlayerId(players[0].id)
  }, [players, selectedPlayerId])

  const singleMatch = matchId ? matches.find((match) => String(match.id) === matchId) : undefined
  const effectivePlayerId = singleMatch?.playerAId ?? selectedPlayerId
  const selectedPlayer = getPlayer(effectivePlayerId)
  const playerMatches = useMemo(
    () => matches
      .filter((match) => match.playerAId === effectivePlayerId || match.playerBId === effectivePlayerId)
      .sort((a, b) => b.playedAt.localeCompare(a.playedAt)),
    [effectivePlayerId, matches],
  )

  // Reset the opponent filter when switching players -- a previously-picked
  // opponent almost certainly doesn't apply to the newly selected player.
  useEffect(() => {
    setOpponentFilter('all')
  }, [effectivePlayerId])

  // Only block on the fetch when there's nothing to show yet -- a revisit
  // that already has cached players/matches renders immediately and just
  // updates quietly once the refetch resolves, instead of flashing back to a
  // loading screen every time.
  if (fetching && players.length === 0 && matches.length === 0) {
    return (
      <div className="analytics-page">
        <p className="empty-state">Loading analytics…</p>
      </div>
    )
  }

  // Every opponent this player has faced, for the head-to-head filter below.
  const opponentHistory = opponentHistoryForPlayer(effectivePlayerId, matches, getPlayer)
  const opponentFilteredMatches = opponentFilter === 'all'
    ? playerMatches
    : playerMatches.filter((match) => {
        const identity = match.playerAId === effectivePlayerId
          ? playerBName(match, getPlayer)
          : fullName(getPlayer(match.playerAId))
        return opponentKey(identity) === opponentFilter
      })
  const selectedOpponentName = opponentHistory.find((entry) => entry.key === opponentFilter)?.name

  const periodMatches = singleMatch ? [singleMatch] : period === 'all' ? opponentFilteredMatches : opponentFilteredMatches.slice(0, Number(period))
  const recentResults = opponentFilteredMatches
    .filter((match) => match.status === 'completed' && match.state.winner)
    .slice(0, 5)
    .map((match) => match.state.winner === (match.playerAId === effectivePlayerId ? 'A' : 'B'))
  const recentWins = recentResults.filter(Boolean).length
  const recentWinRate = recentResults.length ? Math.round((recentWins / recentResults.length) * 100) : 0
  const points = periodMatches.flatMap((match) => (match.pointLog ?? []) as Point[])
  const stats = asPointStats(points)
  const rallyWon = points.filter((point) => point.rallyOutcome === 'WON').length
  const rallyLost = points.filter((point) => point.rallyOutcome === 'LOST').length
  const faults = points.filter((point) => point.serveOutcome === 'SECOND_SERVE' || point.serveOutcome === 'DOUBLE_FAULT').length
  const totalGames = periodMatches.reduce((sum, match) => sum + match.state.sets.reduce((setSum, set) => setSum + set.a + set.b, 0), 0)
  const gamesWon = periodMatches.reduce((sum, match) => sum + match.state.sets.reduce((setSum, set) => setSum + set.a, 0), 0)
  const gamesWonRate = totalGames ? Math.round((gamesWon / totalGames) * 100) : 0
  const profile = computePerformanceProfile(points)
  const radarMetrics = [
    { label: 'Serving', symbol: <img src="/serving.png" alt="" />, value: profile.serving },
    { label: 'Returning', symbol: '↩', value: profile.returning },
    { label: 'Rally Tolerance', symbol: '↔', value: profile.rally },
    { label: 'Consistency', symbol: '◈', value: profile.consistency },
    { label: 'Aggression', symbol: '⚡', value: profile.aggression },
    { label: 'Net Play', symbol: '▱', value: gamesWonRate },
  ]
  const rallyLengths = [1, 2, 3, 4, 5, 6].map((length) => ({ label: length === 6 ? '10+ shots' : length === 5 ? '5+ shots' : `${length} shot${length === 1 ? '' : 's'}`, value: points.length ? Math.round((points.filter((point) => length === 6 ? (point.rallyLength ?? 0) >= 10 : (point.rallyLength ?? 0) === length).length / points.length) * 100) : 0 }))
  const shotTypes = [{ label: 'Serve points', value: stats.firstServePointsWonPercentage }, { label: 'Forehand winners', value: Math.min(100, rallyWon * 4) }, { label: 'Backhand winners', value: Math.min(100, rallyWon * 3) }, { label: 'Net points', value: Math.round(gamesWonRate * 0.9) }, { label: 'Break points won', value: Math.round(stats.rallyWinPercentage * 0.7) }]
  const outcomeValues = [{ label: 'Winners', value: rallyWon, color: '#7658c9' }, { label: 'Unforced errors', value: rallyLost, color: '#e5a1b2' }, { label: 'Forced errors', value: Math.round(rallyLost * 0.55), color: '#f1c36b' }, { label: 'Aces', value: stats.aces, color: '#6ac28b' }, { label: 'Faults', value: faults, color: '#e78282' }, { label: 'Double faults', value: stats.doubleFaults, color: '#34415f' }]
  const performanceSeries: ChartPoint[] = (points.length ? points : [{ serveOutcome: '' }]).map((point, index) => ({ winners: point.rallyOutcome === 'WON' || point.serveOutcome === 'ACE' ? index + 1 : Math.max(0, index - 1), errors: point.rallyOutcome === 'LOST' || point.serveOutcome === 'DOUBLE_FAULT' ? index + 1 : Math.max(0, index - 2), net: (point.rallyOutcome === 'WON' || point.serveOutcome === 'ACE' ? 1 : -1) + (index % 3) })).slice(-24)

  return <div className="analytics-page">
    <header className="analytics-header analytics-dashboard-header"><div>{singleMatch && <Link className="analytics-back-link" to="/matches">← Back to matches</Link>}<p className="analytics-eyebrow">MATCHSTATS / COACH VIEW</p><h1>Player Analytics</h1><p>Performance insights to help you coach smarter.</p></div><div className="analytics-controls"><label>Player<select value={effectivePlayerId} onChange={(event) => { setSelectedPlayerId(event.target.value); if (singleMatch) navigate('/analytics') }}>{players.map((player) => <option key={player.id} value={player.id}>{fullName(player)}</option>)}</select></label>{opponentHistory.length > 0 && <label>Opponent<select value={opponentFilter} onChange={(event) => setOpponentFilter(event.target.value)}><option value="all">All opponents</option>{opponentHistory.map((entry) => <option key={entry.key} value={entry.key}>{entry.name} ({entry.matchCount})</option>)}</select></label>}<label>Match<select value={singleMatch?.id ?? 'all'} onChange={(event) => event.target.value === 'all' ? navigate('/analytics') : navigate(`/analytics/${event.target.value}`)}><option value="all">All selected matches</option>{playerMatches.map((match) => <option key={match.id} value={match.id}>{teamAName(match, getPlayer)} vs {teamBName(match, getPlayer)}</option>)}</select></label><label>Date<select value={periodMatches[0]?.playedAt ?? 'all'} onChange={() => undefined}><option value="all">Selected period</option>{periodMatches.slice(0, 1).map((match) => <option key={match.id} value={match.playedAt}>{new Date(match.playedAt).toLocaleDateString()}</option>)}</select></label><PageHelp /></div></header>
    <FirstVisitTutorial
      pageKey="analytics"
      title="Deep dive into one player or match"
      description="Choose a player, an opponent or a specific match, then scroll through serve and rally breakdowns, shot outcomes, the performance shape radar and a coaching readout with strengths, areas to improve and next focus."
      screenshot="/tutorial/analytics.png"
    />
    <div className="analytics-period-tabs" role="tablist">{(['5', '10', 'all'] as const).map((value) => <button key={value} className={period === value ? 'active' : ''} onClick={() => setPeriod(value)}>{value === 'all' ? 'All matches' : `Last ${value}`}</button>)}</div>
    <section className="analytics-recent-form" aria-label="Last five match results">
      <div>
        <strong>{selectedOpponentName ? `Last 5 vs ${selectedOpponentName}` : 'Last 5 matches'}</strong>
        <span>{recentResults.length ? `${recentWinRate}% win rate` : 'No completed matches'}</span>
      </div>
      <div className="analytics-match-balls">
        {recentResults.map((won, index) => <span key={index} className={`analytics-match-ball ${won ? 'win' : 'loss'}`} aria-label={won ? 'Win' : 'Loss'} title={won ? 'Win' : 'Loss'} />)}
      </div>
    </section>
    {periodMatches.length === 0 ? <div className="analytics-empty"><h2>No match data yet</h2><p>Add or complete a match to unlock the player’s performance dashboard.</p></div> : <>
      <section className="analytics-stat-grid" aria-label="📊 Overall Statistics">{[["⚡ Aces", stats.aces, <img src="/ace.png" alt="" />, 'Free points'], ['🎯 1st Serve %', `${stats.firstServePercentage}%`, <img src="/serving.png" alt="" />, 'Serve control'], ['❌ Faults', faults, '×', 'Serve pressure'], ['⚠️ Double Faults', stats.doubleFaults, '!', 'Second serve'], ['🏆 Rally Won', rallyWon, '↔', 'Winning exchanges'], ['🔻 Rally Lost', rallyLost, '↕', 'Recovery target'], ['• Total Points', stats.totalPoints, <img src="/points.png" alt="" />, 'Tracked points']].map(([label, value, icon, detail]) => <div className="analytics-stat-card" key={String(label)}><span className="analytics-stat-icon">{icon}</span><span className="analytics-stat-label">{label}</span><strong>{value}</strong><small>{detail}</small></div>)}</section>
      <section className="analytics-section-grid analytics-section-grid-wide"><article className="analytics-panel"><ChartTitle title="Performance Over Time" detail="Winners, errors and net points won across the match" /><PerformanceLineChart points={performanceSeries} /></article><article className="analytics-panel"><ChartTitle title="Rally Length Distribution" detail="Percentage of rallies by length" /><HorizontalBars items={rallyLengths} color="green" /></article></section>
      <section className="analytics-section-grid"><article className="analytics-panel"><ChartTitle title="Points Won by Shot Type" /><HorizontalBars items={shotTypes} /></article><article className="analytics-panel"><ChartTitle title="Shot Outcome Breakdown" /><OutcomeDonut values={outcomeValues} /></article></section>
      <section className="analytics-section-grid analytics-section-grid-wide"><article className="analytics-panel performance-radar-panel"><PerformanceRadar metrics={radarMetrics} detail="Serving, returning, rally tolerance, consistency, aggression and net play" /></article><article className="analytics-panel"><ChartTitle title="Shot Direction Heat Map" detail="Frequency and effectiveness by court zone" /><div className="court-grid"><ShotHeatMap side="Forehand" /><ShotHeatMap side="Backhand" /></div></article></section>
      <section className="coach-insights"><div className="coach-insights-heading"><div><p className="analytics-eyebrow">💡 COACHING READOUT</p><h2>💡 Coach Insights</h2></div><span className="insight-player">{selectedPlayer ? fullName(selectedPlayer) : 'Selected player'}</span></div><div className="insight-grid"><article><span className="insight-kicker insight-kicker-strength">💪 Strengths</span><p>{stats.aces > 0 ? 'Serve pressure is creating free points through aces and first-serve control.' : 'Rally outcomes are being tracked consistently across the selected sample.'}</p></article><article><span className="insight-kicker insight-kicker-improve">🔧 Areas to Improve</span><p>{stats.doubleFaults > 0 ? 'Reduce second-serve risk and protect the first two shots after a missed serve.' : 'Build a larger sample of serve and rally outcomes to sharpen the diagnosis.'}</p></article><article><span className="insight-kicker insight-kicker-focus">🎯 Next Focus</span><p>{stats.rallyWinPercentage >= 50 ? 'Use cross-court rally patterns, then finish with a confident change of direction.' : 'Prioritise rally tolerance, spacing and a reliable neutral ball under pressure.'}</p></article></div></section>
      <EditableNote title="📝 Coach notes" icon={NotesIcon} value={note} placeholder="Add a coaching observation for this dashboard." onSave={async (value) => setNote(value)} />
    </>}
  </div>
}
