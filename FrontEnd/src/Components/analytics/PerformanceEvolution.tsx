import { useMemo, useState } from 'react'
import { Card } from '../dashboard/Card'
import { HelpButton } from '../common/HelpButton'
import { AnalyticsIcon } from '../dashboard/icons'
import type { PerformanceProfile } from '../../utils/pointStats'

type MetricKey = keyof PerformanceProfile

const METRICS: { key: MetricKey; label: string }[] = [
  { key: 'overall', label: 'Overall' },
  { key: 'serving', label: 'Serving' },
  { key: 'returning', label: 'Returning' },
  { key: 'rally', label: 'Rally' },
  { key: 'aggression', label: 'Aggression' },
]

// A coach can have anywhere from one match to a hundred+ on record for a
// player -- plotting every single one would make the axis unreadable, so
// past this many matches, nearby matches are grouped into this many
// evenly-sized buckets (each bucket's value averaged) instead. The scale
// adapts on its own; nothing here needs configuring per player.
const MAX_POINTS_ON_AXIS = 12

type SeriesEntry = { label: string; title: string; profile: PerformanceProfile }

function average(slice: PerformanceProfile[], key: MetricKey) {
  return Math.round(slice.reduce((sum, p) => sum + p[key], 0) / slice.length)
}

function buildSeries(points: PerformanceProfile[]): SeriesEntry[] {
  const total = points.length
  if (total === 0) return []

  if (total <= MAX_POINTS_ON_AXIS) {
    return points.map((profile, index) => ({
      label: `M${index + 1}`,
      title: `Match ${index + 1}`,
      profile,
    }))
  }

  const bucketSize = Math.ceil(total / MAX_POINTS_ON_AXIS)
  const entries: SeriesEntry[] = []

  for (let start = 0; start < total; start += bucketSize) {
    const slice = points.slice(start, start + bucketSize)
    const end = start + slice.length
    const grouped = slice.length > 1

    entries.push({
      label: grouped ? `M${start + 1}-${end}` : `M${end}`,
      title: grouped ? `Matches ${start + 1}-${end} (averaged)` : `Match ${end}`,
      profile: {
        overall: average(slice, 'overall'),
        serving: average(slice, 'serving'),
        returning: average(slice, 'returning'),
        rally: average(slice, 'rally'),
        consistency: average(slice, 'consistency'),
        aggression: average(slice, 'aggression'),
      },
    })
  }

  return entries
}

const WIDTH = 560
const HEIGHT = 200
const PAD_X = 24
// Left padding is wider than the right so there's room for the y-axis
// number labels without them overlapping the first plotted point.
const PAD_LEFT = 36
const PAD_TOP = 16
const PAD_BOTTOM = 16
const BALL_SIZE = 16
const Y_TICKS = [0, 25, 50, 75, 100]

// Line-and-marker chart of how one performance figure has trended across a
// player's recorded matches, oldest to most recent -- the "Performance
// Journey" a coach can use to see whether training is showing up in results.
export default function PerformanceEvolution({ points }: { points: PerformanceProfile[] }) {
  const [metric, setMetric] = useState<MetricKey>('overall')
  const series = useMemo(() => buildSeries(points), [points])
  const metricLabel = METRICS.find((m) => m.key === metric)?.label ?? 'Overall'

  const x = (index: number) =>
    series.length > 1 ? PAD_LEFT + (index / (series.length - 1)) * (WIDTH - PAD_LEFT - PAD_X) : (PAD_LEFT + WIDTH - PAD_X) / 2
  const y = (value: number) =>
    PAD_TOP + (1 - Math.max(0, Math.min(100, value)) / 100) * (HEIGHT - PAD_TOP - PAD_BOTTOM)

  const linePoints = series.map((entry, index) => `${x(index)},${y(entry.profile[metric])}`).join(' ')

  return (
    <Card className="performance-evolution-card">
      <div className="help-head">
        <h3 className="heading-icon">
          <AnalyticsIcon size={18} />
          Performance Evolution
        </h3>
        <HelpButton title="Performance Evolution">
          <p>
            Tracks {metricLabel.toLowerCase()} across this player's recorded matches, oldest to most
            recent, so you can see at a glance whether training is translating into match performance.
          </p>
          <p>
            Switch metrics with the tabs above the chart. With a lot of matches on record, nearby
            matches are grouped and averaged so the trend still fits on the axis.
          </p>
        </HelpButton>
      </div>

      <p className="chart-title-detail">See how each part of the game has trended over time.</p>

      <div className="performance-evolution-tabs" role="tablist">
        {METRICS.map((m) => (
          <button
            key={m.key}
            type="button"
            role="tab"
            aria-selected={metric === m.key}
            className={metric === m.key ? 'active' : ''}
            onClick={() => setMetric(m.key)}
          >
            {m.label}
          </button>
        ))}
      </div>

      {series.length === 0 ? (
        <p className="empty-state">No recorded points yet to chart a trend from.</p>
      ) : (
        <div className="performance-evolution-chart-wrap">
          <svg
            className="performance-evolution-chart"
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            role="img"
            aria-label={`${metricLabel} trend across recorded matches`}
          >
            {Y_TICKS.map((tick) => (
              <line
                key={tick}
                className="chart-grid-line"
                x1={PAD_LEFT}
                x2={WIDTH - PAD_X}
                y1={y(tick)}
                y2={y(tick)}
              />
            ))}

            {Y_TICKS.map((tick) => (
              <text
                key={tick}
                className="performance-evolution-axis-label"
                x={PAD_LEFT - 8}
                y={y(tick)}
                textAnchor="end"
                dominantBaseline="middle"
              >
                {tick}
              </text>
            ))}

            {series.length > 1 && <polyline className="performance-evolution-line" points={linePoints} />}

            {series.map((entry, index) => (
              <image
                key={entry.label}
                href="/tennisball.png"
                x={x(index) - BALL_SIZE / 2}
                y={y(entry.profile[metric]) - BALL_SIZE / 2}
                width={BALL_SIZE}
                height={BALL_SIZE}
              >
                <title>{`${entry.title}: ${entry.profile[metric]}%`}</title>
              </image>
            ))}
          </svg>

          <div
            className="performance-evolution-labels"
            style={{
              padding: series.length > 1 ? `0 ${(PAD_X / WIDTH) * 100}% 0 ${(PAD_LEFT / WIDTH) * 100}%` : 0,
              justifyContent: series.length > 1 ? 'space-between' : 'center',
            }}
          >
            {series.map((entry) => (
              <span key={entry.label} title={entry.title}>
                {entry.label}
              </span>
            ))}
          </div>
        </div>
      )}
    </Card>
  )
}
