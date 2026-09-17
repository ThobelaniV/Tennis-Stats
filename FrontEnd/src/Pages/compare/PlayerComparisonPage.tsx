import { useEffect, useMemo, useState } from 'react'
import { Card } from '../../Components/dashboard/Card'
import { FormResultChip } from '../../Components/common/FormResultChip'
import { GenderIcon } from '../../Components/common/GenderIcon'
import { HelpButton } from '../../Components/common/HelpButton'
import PageHelp from '../../routes/PageHelp'
import { useData } from '../../context/DataContext'
import { computePlayerForm } from '../../utils/playerForm'
import { computePerformanceProfile, computePointStats, type PerformanceProfile, type PointStats } from '../../utils/pointStats'
import { opponentHistoryForPlayer, opponentKey, type OpponentHistoryEntry } from '../../utils/opponentHistory'
import { initials } from '../../utils/initials'
import { fullName } from '../../utils/playerName'
import { playerBName } from '../../utils/matchDisplay'
import { formatMatchScore } from '../../utils/tennisScoring'
import type { Match, Player } from '../../types'
import './PlayerComparisonPage.css'

/* =========================================================
   COMPARISON SUBJECTS
   ========================================================= */
// Either side can compare a roster player, or one of that roster player's
// past opponents. Opponents only exist as a free-text name on a match (see
// utils/opponentHistory) -- there's no profile, and no point-by-point data
// recorded from their side of the net, so they carry a lot less detail than
// a roster player does.
type CompareSubject =
  | { kind: 'roster'; id: string; player: Player }
  | { kind: 'opponent'; key: string; name: string }

function subjectMatches(subject: CompareSubject, matches: Match[], getPlayer: (id: string) => Player | undefined) {
  if (subject.kind === 'roster') {
    const list = matches
      .filter((m) => m.playerAId === subject.id || m.playerBId === subject.id)
      .slice()
      .sort((a, b) => (a.playedAt < b.playedAt ? 1 : -1))
    return { list, isSideA: (m: Match) => m.playerAId === subject.id }
  }

  // An opponent never "owns" a match -- they only ever show up as the
  // free-text side B of a roster player's match -- so gather every match,
  // by any roster player, recorded against this name.
  const list = matches
    .filter((m) => opponentKey(playerBName(m, getPlayer)) === subject.key)
    .slice()
    .sort((a, b) => (a.playedAt < b.playedAt ? 1 : -1))
  return { list, isSideA: () => false }
}

interface SubjectSummary {
  name: string
  photo?: string
  age?: number
  height?: number
  handedness?: string
  sex?: string
  hasDetailedStats: boolean
  matches: Match[]
  isSideA: (m: Match) => boolean
  wins: number
  losses: number
  completedMatches: number
  winRate: number
  totals: { games: number; gamesWon: number; aces: number; doubleFaults: number }
  pointStats: PointStats
  profile: PerformanceProfile
  netPlay: number
  formResults: boolean[]
  recordLabel: string
  tone: string
}

// Point-by-point data (serve outcomes, rally results, aces) is only ever
// recorded for the roster player running live scoring -- an opponent's own
// serving/rally numbers were never captured, so those figures stay at zero
// and hasDetailedStats flags that to the UI instead of showing a fake 0%.
function summarizeSubject(subject: CompareSubject, matches: Match[], getPlayer: (id: string) => Player | undefined): SubjectSummary {
  const { list, isSideA } = subjectMatches(subject, matches, getPlayer)
  const decided = list.filter((m) => m.status === 'completed' && m.state.winner)
  const wins = decided.filter((m) => (isSideA(m) && m.state.winner === 'A') || (!isSideA(m) && m.state.winner === 'B')).length
  const completedMatches = decided.length
  const losses = completedMatches - wins
  const winRate = completedMatches > 0 ? wins / completedMatches : 0

  const totals = list.reduce(
    (acc, m) => {
      const gamesA = m.state.sets.reduce((sum, set) => sum + set.a, 0)
      const gamesB = m.state.sets.reduce((sum, set) => sum + set.b, 0)
      return {
        games: acc.games + gamesA + gamesB,
        gamesWon: acc.gamesWon + (isSideA(m) ? gamesA : gamesB),
        aces: acc.aces + (subject.kind === 'roster' ? (m.stats?.aces ?? 0) : 0),
        doubleFaults: acc.doubleFaults + (subject.kind === 'roster' ? (m.stats?.doubleFaults ?? 0) : 0),
      }
    },
    { games: 0, gamesWon: 0, aces: 0, doubleFaults: 0 },
  )

  const hasDetailedStats = subject.kind === 'roster'
  const pointLog = hasDetailedStats ? list.flatMap((m) => m.pointLog ?? []) : []
  const pointStats = computePointStats(pointLog)
  const profile = computePerformanceProfile(pointLog)
  const netPlay = totals.games > 0 ? Math.round((totals.gamesWon / totals.games) * 100) : 0

  const formResults = decided
    .slice()
    .sort((a, b) => (a.playedAt < b.playedAt ? 1 : -1))
    .slice(0, 5)
    .map((m) => (isSideA(m) && m.state.winner === 'A') || (!isSideA(m) && m.state.winner === 'B'))
    .reverse()

  const rosterForm = subject.kind === 'roster' ? computePlayerForm(subject.id, matches) : null
  const recordLabel = rosterForm
    ? rosterForm.label
    : completedMatches > 0
      ? `${wins}W-${losses}L`
      : 'No matches yet'
  const tone = rosterForm
    ? rosterForm.tone
    : completedMatches === 0
      ? 'unknown'
      : winRate >= 0.6
        ? 'good'
        : winRate <= 0.4
          ? 'cold'
          : 'mixed'

  return {
    name: subject.kind === 'roster' ? fullName(subject.player) : subject.name,
    photo: subject.kind === 'roster' ? subject.player.photo : undefined,
    age: subject.kind === 'roster' ? subject.player.age : undefined,
    height: subject.kind === 'roster' ? subject.player.height : undefined,
    handedness: subject.kind === 'roster' ? subject.player.handedness : undefined,
    sex: subject.kind === 'roster' ? subject.player.sex : undefined,
    hasDetailedStats,
    matches: list,
    isSideA,
    wins,
    losses,
    completedMatches,
    winRate,
    totals,
    pointStats,
    profile,
    netPlay,
    formResults,
    recordLabel,
    tone,
  }
}

// One "Overall" figure per match, oldest -> newest, for the trend chart.
function evolutionSeries(subjectMatchList: Match[]): PerformanceProfile[] {
  return subjectMatchList
    .filter((m) => (m.pointLog?.length ?? 0) > 0)
    .slice()
    .reverse()
    .map((m) => computePerformanceProfile(m.pointLog ?? []))
}

// Resamples a series down to at most `buckets` points (averaged), so two
// subjects with very different match counts can still be plotted as
// comparable career-progress trend lines (0% -> 100% through their record,
// not lined up match-for-match).
function resampleTrend(profiles: PerformanceProfile[], buckets = 8): number[] {
  if (profiles.length === 0) return []
  if (profiles.length <= buckets) return profiles.map((p) => p.overall)

  const bucketSize = Math.ceil(profiles.length / buckets)
  const out: number[] = []
  for (let start = 0; start < profiles.length; start += bucketSize) {
    const slice = profiles.slice(start, start + bucketSize)
    out.push(Math.round(slice.reduce((sum, p) => sum + p.overall, 0) / slice.length))
  }
  return out
}

// Matches recorded directly between these two subjects. Two roster players
// are matched by name (see utils/opponentHistory); a roster player and an
// opponent subject narrow straight to that roster player's own matches
// against that name. Two opponent subjects have no recorded relationship --
// MatchPoint only ever records roster-player-vs-opponent matches.
function headToHead(a: CompareSubject, b: CompareSubject, matches: Match[], getPlayer: (id: string) => Player | undefined): Match[] {
  if (a.kind === 'opponent' && b.kind === 'opponent') return []

  if (a.kind === 'roster' && b.kind === 'roster') {
    const aKey = opponentKey(fullName(a.player))
    const bKey = opponentKey(fullName(b.player))
    return matches
      .filter((m) => {
        if (m.playerAId === a.id) return opponentKey(playerBName(m, getPlayer)) === bKey
        if (m.playerAId === b.id) return opponentKey(playerBName(m, getPlayer)) === aKey
        return false
      })
      .sort((x, y) => (x.playedAt < y.playedAt ? 1 : -1))
  }

  const rosterSide = a.kind === 'roster' ? a : (b as Extract<CompareSubject, { kind: 'roster' }>)
  const opponentSide = a.kind === 'opponent' ? a : (b as Extract<CompareSubject, { kind: 'opponent' }>)

  return matches
    .filter((m) => m.playerAId === rosterSide.id && opponentKey(playerBName(m, getPlayer)) === opponentSide.key)
    .sort((x, y) => (x.playedAt < y.playedAt ? 1 : -1))
}

/* =========================================================
   PRESENTATIONAL PIECES
   ========================================================= */

type CompareRowDef = {
  label: string
  aValue: number
  bValue: number
  format: (value: number) => string
  lowerIsBetter?: boolean
  neutral?: boolean
}

function CompareRow({ row }: { row: CompareRowDef }) {
  const { aValue, bValue, format, lowerIsBetter, neutral } = row
  const aWins = !neutral && aValue !== bValue && (lowerIsBetter ? aValue < bValue : aValue > bValue)
  const bWins = !neutral && aValue !== bValue && (lowerIsBetter ? bValue < aValue : bValue > aValue)

  const total = Math.abs(aValue) + Math.abs(bValue)
  const aShare = total > 0 ? (Math.abs(aValue) / total) * 100 : 50

  return (
    <div className="compare-row">
      <span className={`compare-row-value compare-row-value-a ${aWins ? 'winning' : ''}`}>{format(aValue)}</span>
      <div className="compare-row-mid">
        <span className="compare-row-label">{row.label}</span>
        <div className="compare-row-bar" aria-hidden="true">
          <div className="compare-row-bar-a" style={{ width: `${aShare}%` }} />
          <div className="compare-row-bar-b" style={{ width: `${100 - aShare}%` }} />
        </div>
      </div>
      <span className={`compare-row-value compare-row-value-b ${bWins ? 'winning' : ''}`}>{format(bValue)}</span>
    </div>
  )
}

type RadarAxis = { label: string; a: number; b: number }

// Sized so the label ring sits well inside the box even without extra
// wrapper padding -- labels here carry two lines (title + both players'
// values), so the bottom axis ("Consistency", pointing straight down) needs
// more clearance than the single-player radar to avoid overlapping the
// legend underneath.
const RADAR_SIZE = 260
const RADAR_CENTER = RADAR_SIZE / 2
const RADAR_RADIUS = 74
const RADAR_LABEL_RADIUS = RADAR_RADIUS + 32
const RADAR_RINGS = [25, 50, 75, 100]

function radarPoint(index: number, total: number, radius: number) {
  const angle = (Math.PI * 2 * index) / total - Math.PI / 2
  return { x: RADAR_CENTER + radius * Math.cos(angle), y: RADAR_CENTER + radius * Math.sin(angle) }
}

function ComparisonRadar({ axes, nameA, nameB }: { axes: RadarAxis[]; nameA: string; nameB: string }) {
  const total = axes.length
  const shapePoints = (key: 'a' | 'b') =>
    axes
      .map((axis, i) => {
        const { x, y } = radarPoint(i, total, (RADAR_RADIUS * Math.max(0, Math.min(100, axis[key]))) / 100)
        return `${x},${y}`
      })
      .join(' ')

  return (
    <div className="compare-radar-wrap">
      <svg viewBox={`0 0 ${RADAR_SIZE} ${RADAR_SIZE}`} className="compare-radar-svg">
        {RADAR_RINGS.map((ring) => (
          <polygon
            key={ring}
            className="compare-radar-ring"
            points={axes.map((_, i) => { const { x, y } = radarPoint(i, total, (RADAR_RADIUS * ring) / 100); return `${x},${y}` }).join(' ')}
          />
        ))}

        {axes.map((axis, i) => {
          const { x, y } = radarPoint(i, total, RADAR_RADIUS)
          return <line key={axis.label} className="compare-radar-axis" x1={RADAR_CENTER} y1={RADAR_CENTER} x2={x} y2={y} />
        })}

        <polygon className="compare-radar-shape-a" points={shapePoints('a')} />
        <polygon className="compare-radar-shape-b" points={shapePoints('b')} />

        {axes.map((axis, i) => {
          const { x, y } = radarPoint(i, total, (RADAR_RADIUS * Math.max(0, Math.min(100, axis.a))) / 100)
          return <circle key={`a-${axis.label}`} className="compare-radar-dot-a" cx={x} cy={y} r={3.5} />
        })}
        {axes.map((axis, i) => {
          const { x, y } = radarPoint(i, total, (RADAR_RADIUS * Math.max(0, Math.min(100, axis.b))) / 100)
          return <circle key={`b-${axis.label}`} className="compare-radar-dot-b" cx={x} cy={y} r={3.5} />
        })}
      </svg>

      <div className="compare-radar-labels">
        {axes.map((axis, i) => {
          const { x, y } = radarPoint(i, total, RADAR_LABEL_RADIUS)
          return (
            <div key={axis.label} className="compare-radar-label" style={{ left: `${(x / RADAR_SIZE) * 100}%`, top: `${(y / RADAR_SIZE) * 100}%` }}>
              <span className="compare-radar-label-title">{axis.label}</span>
              <span className="compare-radar-label-values">
                <b className="compare-a-text">{axis.a}%</b> · <b className="compare-b-text">{axis.b}%</b>
              </span>
            </div>
          )
        })}
      </div>

      <div className="compare-radar-legend">
        <span><i className="compare-legend-dot compare-legend-dot-a" />{nameA}</span>
        <span><i className="compare-legend-dot compare-legend-dot-b" />{nameB}</span>
      </div>
    </div>
  )
}

const TREND_WIDTH = 520
const TREND_HEIGHT = 160
const TREND_PAD_X = 12
const TREND_PAD_TOP = 14
const TREND_PAD_BOTTOM = 14

function TrendChart({ seriesA, seriesB }: { seriesA: number[]; seriesB: number[] }) {
  const y = (value: number) => TREND_PAD_TOP + (1 - Math.max(0, Math.min(100, value)) / 100) * (TREND_HEIGHT - TREND_PAD_TOP - TREND_PAD_BOTTOM)
  const line = (series: number[]) =>
    series
      .map((value, i) => {
        const x = series.length > 1 ? TREND_PAD_X + (i / (series.length - 1)) * (TREND_WIDTH - TREND_PAD_X * 2) : TREND_WIDTH / 2
        return `${x},${y(value)}`
      })
      .join(' ')

  return (
    <svg className="compare-trend-chart" viewBox={`0 0 ${TREND_WIDTH} ${TREND_HEIGHT}`} role="img" aria-label="Overall performance trend for both subjects">
      {[0, 50, 100].map((tick) => (
        <line key={tick} className="compare-trend-grid" x1={TREND_PAD_X} x2={TREND_WIDTH - TREND_PAD_X} y1={y(tick)} y2={y(tick)} />
      ))}
      {seriesA.length > 1 && <polyline className="compare-trend-line-a" points={line(seriesA)} />}
      {seriesB.length > 1 && <polyline className="compare-trend-line-b" points={line(seriesB)} />}
    </svg>
  )
}

function MiniGameRow({ match, isSideA, getPlayer }: { match: Match; isSideA: (m: Match) => boolean; getPlayer: (id: string) => Player | undefined }) {
  const sideA = isSideA(match)
  const opponentLabel = sideA ? playerBName(match, getPlayer) : fullName(getPlayer(match.playerAId))
  const isCompleted = match.status === 'completed'
  const isUpcoming = match.status === 'upcoming'
  const won = isCompleted && match.state.winner === (sideA ? 'A' : 'B')
  const label = isCompleted ? (won ? 'Win' : 'Loss') : isUpcoming ? 'Upcoming' : 'Live'
  const cls = isCompleted ? (won ? 'tag tag-win' : 'tag tag-loss') : isUpcoming ? 'tag tag-upcoming' : 'tag tag-live'

  return (
    <li>
      <div className="game-row">
        <div className="game-main">
          <span className={cls}>{label}</span>
          <span className="game-opponent">vs {opponentLabel}</span>
          <span className="game-score">{formatMatchScore(match.state)}</span>
        </div>
        <div className="game-meta">
          <span>{new Date(match.playedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
        </div>
      </div>
    </li>
  )
}

type Mode = 'roster' | 'opponent'

function PlayerPickerCard({
  side,
  mode,
  onModeChange,
  opponentOptions,
  opponentCaption,
  rosterOptions,
  rosterValue,
  onRosterChange,
  opponentValue,
  onOpponentChange,
  summary,
}: {
  side: 'a' | 'b'
  mode: Mode
  onModeChange: (mode: Mode) => void
  opponentOptions: OpponentHistoryEntry[]
  opponentCaption: string
  rosterOptions: Player[]
  rosterValue: string
  onRosterChange: (id: string) => void
  opponentValue: string
  onOpponentChange: (key: string) => void
  summary: SubjectSummary | undefined
}) {
  const canUseOpponents = opponentOptions.length > 0

  return (
    <Card className={`compare-picker-card compare-picker-${side}`}>
      <div className="compare-picker-photo">
        {summary?.photo ? <img src={summary.photo} alt={summary.name} /> : <span>{summary ? initials(summary.name) : '?'}</span>}
      </div>

      <div className="compare-mode-toggle">
        <span className="compare-mode-toggle-thumb" data-mode={mode} aria-hidden="true" />
        <button type="button" className={mode === 'roster' ? 'active' : ''} onClick={() => onModeChange('roster')}>
          Our players
        </button>
        <button
          type="button"
          className={mode === 'opponent' ? 'active' : ''}
          disabled={!canUseOpponents}
          title={canUseOpponents ? undefined : "Pick a roster player on the other side first"}
          onClick={() => canUseOpponents && onModeChange('opponent')}
        >
          Opponents
        </button>
      </div>

      {mode === 'roster' ? (
        <select className="compare-picker-select" value={rosterValue} onChange={(e) => onRosterChange(e.target.value)}>
          {rosterOptions.map((p) => (
            <option key={p.id} value={p.id}>{fullName(p)}</option>
          ))}
        </select>
      ) : (
        <>
          <select className="compare-picker-select" value={opponentValue} onChange={(e) => onOpponentChange(e.target.value)}>
            {opponentOptions.map((o) => (
              <option key={o.key} value={o.key}>{o.name} ({o.matchCount})</option>
            ))}
          </select>
          <p className="compare-picker-caption">{opponentCaption}</p>
        </>
      )}

      {summary && (
        <div className="compare-picker-meta">
          {summary.sex && <GenderIcon sex={summary.sex} size={14} />}
          {summary.age ? <span>{summary.age}yo</span> : null}
          {summary.handedness ? <span>{summary.handedness}</span> : null}
          <span className={`compare-form-badge compare-form-badge-${summary.tone}`}>{summary.recordLabel}</span>
        </div>
      )}
    </Card>
  )
}

/* =========================================================
   PAGE
   ========================================================= */

export default function PlayerComparisonPage() {
  const { players, matches, getPlayer } = useData()

  // rosterA/rosterB are always a roster player id, regardless of which mode
  // each side is displaying -- they're the "anchor" the other side's
  // Opponents list is derived from, so switching a side to Opponents mode
  // never breaks the other side's opponent list.
  const [rosterA, setRosterA] = useState('')
  const [rosterB, setRosterB] = useState('')
  const [modeA, setModeA] = useState<Mode>('roster')
  const [modeB, setModeB] = useState<Mode>('roster')
  const [opponentA, setOpponentA] = useState('')
  const [opponentB, setOpponentB] = useState('')

  useEffect(() => {
    if (players.length === 0) return
    setRosterA((current) => current || players[0].id)
    setRosterB((current) => current || players.find((p) => p.id !== players[0].id)?.id || '')
  }, [players])

  const rosterPlayerA = players.find((p) => p.id === rosterA)
  const rosterPlayerB = players.find((p) => p.id === rosterB)

  const opponentOptionsForA = useMemo(
    () => (rosterPlayerB ? opponentHistoryForPlayer(rosterPlayerB.id, matches, getPlayer) : []),
    [rosterPlayerB, matches, getPlayer],
  )
  const opponentOptionsForB = useMemo(
    () => (rosterPlayerA ? opponentHistoryForPlayer(rosterPlayerA.id, matches, getPlayer) : []),
    [rosterPlayerA, matches, getPlayer],
  )

  // Fall back to roster mode (or re-pick) if the chosen opponent stops being
  // valid -- e.g. the other side's anchor changed and no longer has that
  // opponent on record.
  useEffect(() => {
    if (modeA !== 'opponent') return
    if (opponentOptionsForA.some((o) => o.key === opponentA)) return
    if (opponentOptionsForA.length > 0) setOpponentA(opponentOptionsForA[0].key)
    else setModeA('roster')
  }, [modeA, opponentOptionsForA, opponentA])

  useEffect(() => {
    if (modeB !== 'opponent') return
    if (opponentOptionsForB.some((o) => o.key === opponentB)) return
    if (opponentOptionsForB.length > 0) setOpponentB(opponentOptionsForB[0].key)
    else setModeB('roster')
  }, [modeB, opponentOptionsForB, opponentB])

  const subjectA: CompareSubject | undefined =
    modeA === 'roster'
      ? rosterPlayerA
        ? { kind: 'roster', id: rosterPlayerA.id, player: rosterPlayerA }
        : undefined
      : (() => {
          const entry = opponentOptionsForA.find((o) => o.key === opponentA)
          return entry ? { kind: 'opponent', key: entry.key, name: entry.name } : undefined
        })()

  const subjectB: CompareSubject | undefined =
    modeB === 'roster'
      ? rosterPlayerB
        ? { kind: 'roster', id: rosterPlayerB.id, player: rosterPlayerB }
        : undefined
      : (() => {
          const entry = opponentOptionsForB.find((o) => o.key === opponentB)
          return entry ? { kind: 'opponent', key: entry.key, name: entry.name } : undefined
        })()

  const summaryA = subjectA ? summarizeSubject(subjectA, matches, getPlayer) : undefined
  const summaryB = subjectB ? summarizeSubject(subjectB, matches, getPlayer) : undefined
  const bothDetailed = Boolean(summaryA?.hasDetailedStats && summaryB?.hasDetailedStats)

  const h2h = subjectA && subjectB ? headToHead(subjectA, subjectB, matches, getPlayer) : []
  const h2hDecided = h2h.filter((m) => m.status === 'completed' && m.state.winner)
  const h2hWinsA = summaryA ? h2hDecided.filter((m) => (summaryA.isSideA(m) && m.state.winner === 'A') || (!summaryA.isSideA(m) && m.state.winner === 'B')).length : 0
  const h2hWinsB = h2hDecided.length - h2hWinsA

  const trendA = summaryA ? resampleTrend(evolutionSeries(summaryA.matches)) : []
  const trendB = summaryB ? resampleTrend(evolutionSeries(summaryB.matches)) : []

  const rows: CompareRowDef[] = summaryA && summaryB ? [
    { label: 'Win rate', aValue: Math.round(summaryA.winRate * 100), bValue: Math.round(summaryB.winRate * 100), format: (v) => `${v}%` },
    { label: 'Games won %', aValue: summaryA.netPlay, bValue: summaryB.netPlay, format: (v) => `${v}%` },
    { label: 'Matches recorded', aValue: summaryA.matches.length, bValue: summaryB.matches.length, format: (v) => String(v), neutral: true },
    ...(bothDetailed
      ? [
          { label: 'Aces / match', aValue: summaryA.matches.length ? summaryA.totals.aces / summaryA.matches.length : 0, bValue: summaryB.matches.length ? summaryB.totals.aces / summaryB.matches.length : 0, format: (v: number) => v.toFixed(1) },
          { label: 'Double faults / match', aValue: summaryA.matches.length ? summaryA.totals.doubleFaults / summaryA.matches.length : 0, bValue: summaryB.matches.length ? summaryB.totals.doubleFaults / summaryB.matches.length : 0, format: (v: number) => v.toFixed(1), lowerIsBetter: true },
          { label: '1st serve %', aValue: summaryA.pointStats.firstServePercentage, bValue: summaryB.pointStats.firstServePercentage, format: (v: number) => `${v}%` },
          { label: '1st serve points won', aValue: summaryA.pointStats.firstServePointsWonPercentage, bValue: summaryB.pointStats.firstServePointsWonPercentage, format: (v: number) => `${v}%` },
          { label: '2nd serve points won', aValue: summaryA.pointStats.secondServePointsWonPercentage, bValue: summaryB.pointStats.secondServePointsWonPercentage, format: (v: number) => `${v}%` },
          { label: 'Rally win %', aValue: summaryA.pointStats.rallyWinPercentage, bValue: summaryB.pointStats.rallyWinPercentage, format: (v: number) => `${v}%` },
          { label: 'Avg rally length', aValue: summaryA.pointStats.averageRallyLength, bValue: summaryB.pointStats.averageRallyLength, format: (v: number) => v.toFixed(1), neutral: true },
        ]
      : []),
  ] : []

  const radarAxes: RadarAxis[] = summaryA && summaryB ? [
    { label: 'Serving', a: summaryA.profile.serving, b: summaryB.profile.serving },
    { label: 'Returning', a: summaryA.profile.returning, b: summaryB.profile.returning },
    { label: 'Rally', a: summaryA.profile.rally, b: summaryB.profile.rally },
    { label: 'Consistency', a: summaryA.profile.consistency, b: summaryB.profile.consistency },
    { label: 'Aggression', a: summaryA.profile.aggression, b: summaryB.profile.aggression },
    { label: 'Net Play', a: summaryA.netPlay, b: summaryB.netPlay },
  ] : []

  const rosterOptionsFor = (excludeId: string) => players.filter((p) => p.id !== excludeId)

  return (
    <div className="page compare-page">
      <header className="page-header">
        <div>
          <h1>Player Comparison</h1>
          <p className="page-subtitle">Put two players -- or a player and one of their opponents -- side by side.</p>
        </div>
        <PageHelp />
      </header>

      {players.length < 2 ? (
        <Card>
          <p className="empty-state">Add at least two players to your roster to compare them.</p>
        </Card>
      ) : (
        <>
          <div className="compare-picker-row">
            <PlayerPickerCard
              side="a"
              mode={modeA}
              onModeChange={setModeA}
              opponentOptions={opponentOptionsForA}
              opponentCaption={rosterPlayerB ? `${fullName(rosterPlayerB)}'s opponents` : ''}
              rosterOptions={rosterOptionsFor(rosterB)}
              rosterValue={rosterA}
              onRosterChange={setRosterA}
              opponentValue={opponentA}
              onOpponentChange={setOpponentA}
              summary={summaryA}
            />

            <div className="compare-vs-badge">VS</div>

            <PlayerPickerCard
              side="b"
              mode={modeB}
              onModeChange={setModeB}
              opponentOptions={opponentOptionsForB}
              opponentCaption={rosterPlayerA ? `${fullName(rosterPlayerA)}'s opponents` : ''}
              rosterOptions={rosterOptionsFor(rosterA)}
              rosterValue={rosterB}
              onRosterChange={setRosterB}
              opponentValue={opponentB}
              onOpponentChange={setOpponentB}
              summary={summaryB}
            />
          </div>

          {!summaryA || !summaryB ? (
            <Card>
              <p className="empty-state">Select two players (or opponents) to compare.</p>
            </Card>
          ) : (
            <>
              <Card className="compare-h2h-card">
                <div className="help-head">
                  <h3 className="heading-icon">Head-to-head</h3>
                  <HelpButton title="Head-to-head">
                    <p>Only counts matches recorded directly between these two -- not matches either of them played against anyone else.</p>
                  </HelpButton>
                </div>

                {h2h.length === 0 ? (
                  <p className="empty-state">{summaryA.name} and {summaryB.name} haven't played each other yet.</p>
                ) : (
                  <>
                    <div className="compare-h2h-score">
                      <span className="compare-a-text">{h2hWinsA}</span>
                      <span className="compare-h2h-score-sep">&ndash;</span>
                      <span className="compare-b-text">{h2hWinsB}</span>
                    </div>
                    <ul className="recent-games-list compare-h2h-list">
                      {h2h.slice(0, 5).map((m) => <MiniGameRow key={m.id} match={m} isSideA={summaryA.isSideA} getPlayer={getPlayer} />)}
                    </ul>
                  </>
                )}
              </Card>

              <Card className="compare-overview-card">
                <h3 className="heading-icon">Overview</h3>
                {!bothDetailed && (
                  <p className="compare-note">
                    Serve and rally stats are only ever recorded for a roster player running live scoring, so they're
                    hidden here while comparing an opponent.
                  </p>
                )}
                <div className="compare-rows">
                  {rows.map((row) => <CompareRow key={row.label} row={row} />)}
                </div>
              </Card>

              <Card className="compare-radar-card">
                <div className="help-head">
                  <h3 className="heading-icon">Performance shape</h3>
                  <HelpButton title="Performance shape">
                    <p>Serving, returning, rally tolerance, consistency, aggression and net play, plotted for both on one 0-100 scale -- overlap shows where they're evenly matched, gaps show the edge.</p>
                  </HelpButton>
                </div>
                {bothDetailed ? (
                  <ComparisonRadar axes={radarAxes} nameA={summaryA.name} nameB={summaryB.name} />
                ) : (
                  <p className="empty-state">
                    Performance shape needs point-by-point data, which MatchPoint only records for roster players --
                    pick two roster players to compare shapes.
                  </p>
                )}
              </Card>

              <Card className="compare-trend-card">
                <div className="help-head">
                  <h3 className="heading-icon">Recent trends</h3>
                  <HelpButton title="Recent trends">
                    <p>Each line tracks that side's own Overall performance figure across their recorded matches, oldest to most recent, resampled onto the same 0-100% timeline so different match counts can still be compared.</p>
                  </HelpButton>
                </div>

                <div className="compare-trend-forms">
                  <div className="compare-trend-form">
                    <span className="compare-a-text compare-trend-form-name">{summaryA.name}</span>
                    <div className="player-form-strip">
                      {summaryA.formResults.length > 0 ? summaryA.formResults.map((won, i) => <FormResultChip key={i} result={won ? 'W' : 'L'} size={22} />) : <span className="empty-state">No form yet</span>}
                    </div>
                  </div>
                  <div className="compare-trend-form">
                    <span className="compare-b-text compare-trend-form-name">{summaryB.name}</span>
                    <div className="player-form-strip">
                      {summaryB.formResults.length > 0 ? summaryB.formResults.map((won, i) => <FormResultChip key={i} result={won ? 'W' : 'L'} size={22} />) : <span className="empty-state">No form yet</span>}
                    </div>
                  </div>
                </div>

                {!bothDetailed ? (
                  <p className="compare-note">The Overall trend line needs point-by-point data, so it's hidden while comparing an opponent -- form above still reflects match results either way.</p>
                ) : trendA.length === 0 && trendB.length === 0 ? (
                  <p className="empty-state">Not enough recorded points yet to chart a trend.</p>
                ) : (
                  <TrendChart seriesA={trendA} seriesB={trendB} />
                )}
              </Card>

              <div className="compare-split-row">
                <Card>
                  <h3 className="heading-icon compare-a-text">{summaryA.name} &ndash; recent games</h3>
                  {summaryA.matches.length === 0 ? (
                    <p className="empty-state">No matches recorded yet.</p>
                  ) : (
                    <ul className="recent-games-list">
                      {summaryA.matches.slice(0, 5).map((m) => <MiniGameRow key={m.id} match={m} isSideA={summaryA.isSideA} getPlayer={getPlayer} />)}
                    </ul>
                  )}
                </Card>

                <Card>
                  <h3 className="heading-icon compare-b-text">{summaryB.name} &ndash; recent games</h3>
                  {summaryB.matches.length === 0 ? (
                    <p className="empty-state">No matches recorded yet.</p>
                  ) : (
                    <ul className="recent-games-list">
                      {summaryB.matches.slice(0, 5).map((m) => <MiniGameRow key={m.id} match={m} isSideA={summaryB.isSideA} getPlayer={getPlayer} />)}
                    </ul>
                  )}
                </Card>
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
