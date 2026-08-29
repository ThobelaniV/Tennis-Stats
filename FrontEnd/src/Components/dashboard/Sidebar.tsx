import { useEffect, useState, type ChangeEvent } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { initials } from '../../utils/initials'
import { AnalyticsIcon, DashboardIcon, NotesIcon, PlayersIcon, RacketIcon, TennisBallIcon } from './icons'
import './Sidebar.css'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: DashboardIcon },
  { to: '/players', label: 'Players', icon: PlayersIcon },
  { to: '/matches', label: 'Matches', icon: RacketIcon },
  { to: '/match/new', label: 'New Match', icon: RacketIcon },
  { to: '/analytics', label: 'Analytics', icon: AnalyticsIcon },
  { to: '/notes', label: 'Notes', icon: NotesIcon },
]

export function Sidebar() {
  const { user, logout, updateProfile } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [draftName, setDraftName] = useState(user?.name ?? '')
  const [draftEmail, setDraftEmail] = useState(user?.email ?? '')
  const [draftRole, setDraftRole] = useState(user?.role ?? 'Coach')
  const [draftAvatar, setDraftAvatar] = useState(user?.avatar ?? '')

  useEffect(() => {
    if (user) {
      setDraftName(user.name)
      setDraftEmail(user.email)
      setDraftRole(user.role)
      setDraftAvatar(user.avatar ?? '')
    }
  }, [user])

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      setDraftAvatar(typeof reader.result === 'string' ? reader.result : '')
    }
    reader.readAsDataURL(file)
  }

  const handleSaveProfile = () => {
    if (!user) return

    updateProfile({
      name: draftName.trim() || 'Coach',
      email: draftEmail.trim() || user.email,
      role: draftRole.trim() || 'Coach',
      avatar: draftAvatar || undefined,
    })
    setIsEditing(false)
  }

  return (
    <>
      <nav className="sidebar">
        <div className="sidebar-brand">
          <span className="sidebar-brand-mark">
            <TennisBallIcon size={22} />
          </span>
          <span>MatchPoint</span>
        </div>

        {user && (
          <div className="profile-card">
            <div className="avatar-wrap">
              <div className="avatar avatar-md">
                {draftAvatar ? <img src={draftAvatar} alt="Coach profile" /> : <span>{initials(user.name)}</span>}
              </div>
              <button type="button" className="profile-edit-button" onClick={() => setIsEditing(true)} aria-label="Edit profile">
                ✎
              </button>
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
                <NavLink to={link.to} end={link.to === '/dashboard'} className={({ isActive }) => (isActive ? 'active' : '')}>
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

      {isEditing && user && (
        <div className="profile-modal-backdrop" onClick={() => setIsEditing(false)}>
          <div className="profile-modal" onClick={(event) => event.stopPropagation()}>
            <div className="profile-modal-header">
              <h3>Edit profile</h3>
              <button type="button" className="close-button" onClick={() => setIsEditing(false)} aria-label="Close profile editor">
                ×
              </button>
            </div>

            <div className="profile-photo-picker">
              <div className="avatar avatar-lg">
                {draftAvatar ? <img src={draftAvatar} alt="Coach preview" /> : <span>{initials(draftName || user.name)}</span>}
              </div>
              <label className="photo-upload-label" htmlFor="coach-photo-upload">
                Add picture
              </label>
              <input id="coach-photo-upload" type="file" accept="image/*" onChange={handleAvatarChange} />
            </div>

            <div className="profile-form-grid">
              <label>
                Name
                <input value={draftName} onChange={(event) => setDraftName(event.target.value)} />
              </label>
              <label>
                Email
                <input type="email" value={draftEmail} onChange={(event) => setDraftEmail(event.target.value)} />
              </label>
              <label>
                Role
                <input value={draftRole} onChange={(event) => setDraftRole(event.target.value)} />
              </label>
            </div>

            <div className="profile-modal-actions">
              <button type="button" className="btn-ghost" onClick={() => setIsEditing(false)}>
                Cancel
              </button>
              <button type="button" className="btn-primary" onClick={handleSaveProfile}>
                Save changes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
