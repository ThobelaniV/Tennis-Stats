import { useEffect, useState, type ChangeEvent } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { initials } from '../../utils/initials'
import { AnalyticsIcon, DashboardIcon, PlayersIcon, RacketIcon, TennisBallIcon } from './icons'
import './Sidebar.css'

// Main navigation items for the app sidebar.
const links = [
  { to: '/dashboard', label: 'Dashboard', icon: DashboardIcon },
  { to: '/players', label: 'Players', icon: PlayersIcon },
  { to: '/matches', label: 'Matches', icon: RacketIcon },
  { to: '/match/new', label: 'New Match', icon: RacketIcon },
  { to: '/analytics', label: 'Analytics', icon: AnalyticsIcon },
]

export function Sidebar() {
  const { user, logout, updateProfile } = useAuth()

  // Local form state for the profile editor.
  const [isEditing, setIsEditing] = useState(false)
  const [draftName, setDraftName] = useState(user?.name ?? '')
  const [draftEmail, setDraftEmail] = useState(user?.email ?? '')
  const [draftRole, setDraftRole] = useState(user?.role ?? 'Court strategist')
  const [draftAvatar, setDraftAvatar] = useState(user?.avatar ?? '')
  const [isEditingQuickNotes, setIsEditingQuickNotes] = useState(false)

  // Optional flat lilac backdrop instead of the branded tennis-court image.
  // Persisted so the choice sticks across reloads.
  const [lilacBackground, setLilacBackground] = useState(() => {
    try {
      return localStorage.getItem('matchpoint_bg') === 'lilac'
    } catch {
      return false
    }
  })

  useEffect(() => {
    if (lilacBackground) {
      document.body.dataset.bg = 'lilac'
    } else {
      delete document.body.dataset.bg
    }
    try {
      localStorage.setItem('matchpoint_bg', lilacBackground ? 'lilac' : 'default')
    } catch {
      /* storage unavailable — the toggle still works for this session */
    }
  }, [lilacBackground])

  // Keep the editable profile fields in sync when the authenticated user changes.
  useEffect(() => {
    if (user) {
      setDraftName(user.name)
      setDraftEmail(user.email)
      setDraftRole(user.role)
      setDraftAvatar(user.avatar ?? '')
    }
    setIsEditingQuickNotes(false)
  }, [user])

  // Read the chosen image and store it as a data URL so it can be previewed immediately.
  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      setDraftAvatar(typeof reader.result === 'string' ? reader.result : '')
    }
    reader.readAsDataURL(file)
  }

  // Save the edited profile back to the auth context and close the modal.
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
                ✎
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
          <button
            type="button"
            className="btn-ghost bg-toggle"
            aria-pressed={lilacBackground}
            onClick={() => setLilacBackground((value) => !value)}
          >
            <span className="bg-toggle-swatch" aria-hidden="true" />
            {lilacBackground ? 'Default background' : 'Lilac background'}
          </button>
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

              <div className="quick-notes-field">
                <span>Quick Notes</span>
                <button type="button" className="btn-ghost" onClick={() => setIsEditingQuickNotes((value) => !value)}>
                  {isEditingQuickNotes ? 'Close editor' : 'Edit quick notes'}
                </button>
              </div>

              {isEditingQuickNotes && (
                <label>
                  Live match notes
                  <textarea
                    value={draftRole}
                    onChange={(event) => setDraftRole(event.target.value)}
                    rows={4}
                    placeholder="Add key reminders for live matches..."
                  />
                </label>
              )}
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
