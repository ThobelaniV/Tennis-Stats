import type { ComponentType } from 'react'
import { Link } from 'react-router-dom'
import type { IconProps } from './icons'
import './StatTile.css'

export function StatTile({
  label,
  value,
  to,
  icon: Icon,
  onClick,
  active,
}: {
  label: string
  value: string | number
  to?: string
  icon?: ComponentType<IconProps>
  onClick?: () => void
  active?: boolean
}) {
  const content = (
    <>
      {Icon && (
        <div className="stat-tile-icon">
          <Icon size={18} />
        </div>
      )}
      <div className="stat-tile-value">{value}</div>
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
      <Link className="stat-tile stat-tile-link" to={to}>
        {content}
      </Link>
    )
  }

  return <div className="stat-tile">{content}</div>
}
