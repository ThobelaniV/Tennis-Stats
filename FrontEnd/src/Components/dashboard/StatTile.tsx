import type { ComponentType, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { IconProps } from './icons'
import './StatTile.css'

export function StatTile({
  label,
  value,
  to,
  state,
  icon: Icon,
  onClick,
  active,
  progress,
}: {
  label: string
  value?: string | number | ReactNode
  to?: string
  // Passed straight through to the Link, e.g. { filter: 'Upcoming' } so the
  // Matches page can land on a specific filter (same pattern Create Match
  // uses after creating a match).
  state?: unknown
  icon?: ComponentType<IconProps>
  onClick?: () => void
  active?: boolean
  progress?: number
}) {
  const valueDisplay = typeof value === 'number' ? `${value}%` : value
  const progressValue = Math.min(100, Math.max(0, progress ?? 0))

  const content = (
    <>
      {Icon && (
        <div className="stat-tile-icon">
          <Icon size={18} />
        </div>
      )}

      {progress !== undefined ? (
        <>
          <div className="stat-tile-value stat-tile-value-progress">{valueDisplay}</div>
          <div className="stat-tile-progress" aria-label={`${label}: ${progressValue}%`}>
            <div className="stat-tile-progress-fill" style={{ width: `${progressValue}%` }} />
          </div>
          <div className="stat-tile-scale">
            <span>0%</span>
            <span>100%</span>
          </div>
        </>
      ) : typeof value === 'string' || typeof value === 'number' ? (
        <div className="stat-tile-value">{value}</div>
      ) : (
        <div className="stat-tile-custom-value">{value}</div>
      )}

      <div className="stat-tile-label">{label}</div>
    </>
  )

  if (onClick) {
    return (
      <button type="button" className={`stat-tile stat-tile-button ${active ? 'active' : ''}`} onClick={onClick}>
        {content}
      </button>
    )
  }

  if (to) {
    return (
      <Link className="stat-tile stat-tile-link" to={to} state={state}>
        {content}
      </Link>
    )
  }

  return <div className="stat-tile">{content}</div>
}
