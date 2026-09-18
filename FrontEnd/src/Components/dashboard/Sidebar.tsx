import { useEffect, useState, type ChangeEvent } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { initials } from '../../utils/initials'
import { AnalyticsIcon, CompareIcon, DashboardIcon, MatchesIcon, PencilIcon, PlayersIcon } from './icons'
import './Sidebar.css'

// Main navigation items for the app sidebar.
const links = [
  { to: '/dashboard', label: 'Dashboard', icon: DashboardIcon },
  { to: '/players', label: 'Players', icon: PlayersIcon },
  { to: '/matches', label: 'Matches', icon: MatchesIcon },
  { to: '/match/new', label: 'New Match', icon: MatchesIcon },
  { to: '/analytics', label: 'Analytics', icon: AnalyticsIcon },
  { to: '/compare', label: 'Compare', icon: CompareIcon },
]

export function Sidebar() {
  const { user, logout, updateProfile } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [draftName, setDraftName] = useState(user?.name ?? '')
  const [draftEmail, setDraftEmail] = useState(user?.email ?? '')
  const [draftRole, setDraftRole] = useState(user?.role ?? 'Court strategist')
  const [draftAvatar, setDraftAvatar] = useState(user?.avatar ?? '')
  const [draftPhone, setDraftPhone] = useState(user?.phone ?? '')
  const [draftQuickNotes, setDraftQuickNotes] = useState(user?.quickNotes ?? '')

  useEffect(() => {
    if (user) {
      setDraftName(user.name)
      setDraftEmail(user.email)
      setDraftRole(user.role)
      setDraftAvatar(user.avatar ?? '')
      setDraftPhone(user.phone ?? '')
      setDraftQuickNotes(user.quickNotes ?? '')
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
      phone: draftPhone.trim(),
      quickNotes: draftQuickNotes.trim(),
    })
    setIsEditing(false)
  }

  return (
    <>
      <nav className="sidebar">
        {/* Top branding area with the MatchPoint logo. */}
        <div className="sidebar-brand">
          <img src="/matchpoint_logo.svg" alt="MatchPoint logo" className="sidebar-brand-logo" />
        </div>

        {user && (
          <div className="profile-card">
            <div className="avatar-wrap">
              <div className="avatar avatar-md">
                {draftAvatar ? <img src={draftAvatar} alt="Coach profile" /> : <span>{initials(user.name)}</span>}
              </div>
              <button type="button" className="profile-edit-button" onClick={() => setIsEditing(true)} aria-label="Edit profile">
                <PencilIcon size={12} />
              </button>
            </div>
            <div className="profile-card-details">
              <div className="profile-card-name">{user.name}</div>
              <div className="profile-card-role">Coach</div>
              <button type="button" className="profile-card-edit-link" onClick={() => setIsEditing(true)}>
                Edit profile
              </button>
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
              <h3>
                <img className="profile-icon profile-icon-header" src="/player.png" alt="" />
                Edit Coach Profile
              </h3>
              <button type="button" className="close-button" onClick={() => setIsEditing(false)} aria-label="Close profile editor">
                ×
              </button>
            </div>

            <div className="profile-photo-picker">
              <div className="avatar avatar-lg">
                {draftAvatar ? <img src={draftAvatar} alt="Coach preview" /> : <span>{initials(draftName || user.name)}</span>}
              </div>
              <label className="photo-upload-label" htmlFor="coach-photo-upload">
                <img className="profile-icon" src="/camera.png" alt="" />
                Change Photo
              </label>
              <input id="coach-photo-upload" type="file" accept="image/*" onChange={handleAvatarChange} />
            </div>

            <div className="profile-form-grid">
              <label>
                <span className="profile-field-label">
                  <img className="profile-icon" src="/player.png" alt="" />
                  Coach Name
                </span>
                <input value={draftName} onChange={(event) => setDraftName(event.target.value)} />
              </label>
              <label>
                <span className="profile-field-label">
                  <img className="profile-icon" src="/email.png" alt="" />
                  Email
                </span>
                <input type="email" value={draftEmail} onChange={(event) => setDraftEmail(event.target.value)} />
              </label>
              <label>
                <span className="profile-field-label">
                  <img className="profile-icon" src="/phone.png" alt="" />
                  Phone
                </span>
                <input type="tel" value={draftPhone} onChange={(event) => setDraftPhone(event.target.value)} placeholder="+27 00 000 0000" />
              </label>
              <label className="profile-notes-field">
                <span className="profile-field-label">
                  <img className="profile-icon" src="/note.png" alt="" />
                  Quick Notes
                </span>
                <textarea
                  value={draftQuickNotes}
                  onChange={(event) => setDraftQuickNotes(event.target.value)}
                  rows={3}
                  placeholder="Add important coaching notes for live matches..."
                />
              </label>
            </div>

            <div className="profile-modal-actions">
              <button type="button" className="btn-ghost" onClick={() => setIsEditing(false)}>
                <img className="profile-icon" src="/cancel.svg" alt="" />
                Cancel
              </button>
              <button type="button" className="btn-primary" onClick={handleSaveProfile}>
                <img className="profile-icon" src="/save.png" alt="" />
                Save changes
              </button>
            </div>
          </div>
        </div>
      )}

    </>
  )
}
