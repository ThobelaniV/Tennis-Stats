import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { initials } from '../../utils/initials'
import { AnalyticsIcon, DashboardIcon, NotesIcon, PlayersIcon, RacketIcon, TennisBallIcon } from './icons'
import './Sidebar.css'

const links = [
  { to: '/', label: 'Dashboard', icon: DashboardIcon },
  { to: '/players', label: 'Players', icon: PlayersIcon },
  { to: '/matches', label: 'Matches', icon: RacketIcon },
  { to: '/match/new', label: 'New Match', icon: RacketIcon },
  { to: '/analytics', label: 'Analytics', icon: AnalyticsIcon },
  { to: '/notes', label: 'Notes', icon: NotesIcon },
]

export function Sidebar() {
  const { user, logout } = useAuth()

  return (
    <nav className="sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-brand-mark">
          <TennisBallIcon size={22} />
        </span>
        <span>MatchPoint</span>
      </div>

      {user && (
        <div className="profile-card">
          <div className="avatar avatar-md">
            {user.avatar ? <img src={user.avatar} alt="" /> : <span>{initials(user.name)}</span>}
          </div>
          <div className="profile-card-details">
            <div className="profile-card-name">{user.name}</div>
            <div className="profile-card-role">{user.role}</div>
            <div className="profile-card-email">{user.email}</div>
          </div>
        </div>
      )}

      <ul className="sidebar-links">
        {links.map((link) => {
          const Icon = link.icon
          return (
            <li key={link.to}>
              <NavLink to={link.to} end={link.to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
                <Icon size={18} />
                {link.label}
              </NavLink>
            </li>
          )
        })}
      </ul>
      <div className="sidebar-footer">
        <button className="btn-ghost" onClick={logout}>
          Log out
        </button>
      </div>
    </nav>
  )
}
