import {
  useEffect,
  useState,
  type ChangeEvent,
} from 'react'

import {
  NavLink,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { initials } from '../../utils/initials'
import { getPageHelp } from '../../routes/PageHelp'

import {
  AnalyticsIcon,
  DashboardIcon,
  MatchesIcon,
  PencilIcon,
  PlayersIcon,
} from './icons'

import './Sidebar.css'


type SidebarIconProps = {
  size?: number
}


function LiveMatchIcon({
  size = 18,
}: SidebarIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="3"
        width="16"
        height="18"
        rx="5"
      />

      <path d="M10 9L15 12L10 15V9Z" />
    </svg>
  )
}


function ComparisonIcon({
  size = 18,
}: SidebarIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle
        cx="7"
        cy="7"
        r="3"
      />

      <circle
        cx="17"
        cy="7"
        r="3"
      />

      <path d="M2.5 19c0-3 2-5 4.5-5s4.5 2 4.5 5" />

      <path d="M12.5 19c0-3 2-5 4.5-5s4.5 2 4.5 5" />

      <path d="M10 11h4" />

      <path d="M12 9v4" />
    </svg>
  )
}


function NoteIcon({
  size = 18,
}: SidebarIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />

      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L12 14l-4 1 1-4 7.5-7.5Z" />
    </svg>
  )
}


function TargetIcon({
  size = 18,
}: SidebarIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
      />

      <circle
        cx="12"
        cy="12"
        r="5"
      />

      <circle
        cx="12"
        cy="12"
        r="1.5"
      />

      <path d="M12 3v3" />
      <path d="M21 12h-3" />
      <path d="M12 21v-3" />
      <path d="M3 12h3" />
    </svg>
  )
}


function OpponentsIcon({
  size = 18,
}: SidebarIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />

      <circle
        cx="9"
        cy="7"
        r="4"
      />

      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />

      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}


function SettingsIcon({
  size = 18,
}: SidebarIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="3"
      />

      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.65 1.65 0 0 0 15 19.4a1.65 1.65 0 0 0-1 .6 1.65 1.65 0 0 0-.4 1.08V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 8.6 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-.6-1 1.65 1.65 0 0 0-1.08-.4H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 8.6a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-.6 1.65 1.65 0 0 0 .4-1.08V3a2 2 0 0 1 4 0v.09A1.65 1.65 0 0 0 15.4 4.6a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.14.37.35.7.6 1 .29.34.67.54 1.08.6H21a2 2 0 0 1 0 4h-.09A1.65 1.65 0 0 0 19.4 15Z" />
    </svg>
  )
}


function SunIcon({
  size = 18,
}: SidebarIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="4.5"
      />

      <path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77" />
    </svg>
  )
}


function MoonIcon({
  size = 18,
}: SidebarIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
    </svg>
  )
}


function HelpIcon({
  size = 18,
}: SidebarIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
      />

      <path d="M9.5 9a2.7 2.7 0 1 1 4.2 2.25c-1.1.72-1.7 1.2-1.7 2.75" />

      <path d="M12 17h.01" />
    </svg>
  )
}


function LogoutIcon({
  size = 18,
}: SidebarIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 17l5-5-5-5" />
      <path d="M15 12H3" />
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
    </svg>
  )
}


const mainLinks = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: DashboardIcon,
  },
  {
    to: '/players',
    label: 'Players',
    icon: PlayersIcon,
  },
  {
    to: '/matches',
    label: 'Matches',
    icon: MatchesIcon,
  },
  {
    to: '/live-match',
    label: 'Live Match',
    icon: LiveMatchIcon,
    navKey: 'live-match',
  },
  {
    to: '/analytics',
    label: 'Analytics',
    icon: AnalyticsIcon,
  },
  {
    to: '/compare',
    label: 'Comparison',
    icon: ComparisonIcon,
  },
]


export function Sidebar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [helpOpen, setHelpOpen] = useState(false)
  const help = getPageHelp(pathname)
  const { theme, toggleTheme } = useTheme()

  useEffect(() => setHelpOpen(false), [pathname])

  const {
    user,
    logout,
    updateProfile,
  } = useAuth()

  const [isEditing, setIsEditing] =
    useState(false)

  const [draftName, setDraftName] =
    useState(user?.name ?? '')

  const [draftEmail, setDraftEmail] =
    useState(user?.email ?? '')

  const [draftRole, setDraftRole] =
    useState(
      user?.role ?? 'Coach'
    )

  const [draftAvatar, setDraftAvatar] =
    useState(user?.avatar ?? '')

  const [draftPhone, setDraftPhone] =
    useState(user?.phone ?? '')

  const [
    draftQuickNotes,
    setDraftQuickNotes,
  ] = useState(
    user?.quickNotes ?? ''
  )


  useEffect(() => {
    if (!user) {
      return
    }

    setDraftName(user.name)
    setDraftEmail(user.email)

    setDraftRole(
      user.role || 'Coach'
    )

    setDraftAvatar(
      user.avatar ?? ''
    )

    setDraftPhone(
      user.phone ?? ''
    )

    setDraftQuickNotes(
      user.quickNotes ?? ''
    )
  }, [user])


  const handleAvatarChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file =
      event.target.files?.[0]

    if (!file) {
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      setDraftAvatar(
        typeof reader.result === 'string'
          ? reader.result
          : ''
      )
    }

    reader.readAsDataURL(file)
  }


  const handleSaveProfile = () => {
    if (!user) {
      return
    }

    updateProfile({
      name:
        draftName.trim() ||
        'Coach',

      email:
        draftEmail.trim() ||
        user.email,

      role:
        draftRole.trim() ||
        'Coach',

      avatar:
        draftAvatar ||
        undefined,

      phone:
        draftPhone.trim(),

      quickNotes:
        draftQuickNotes.trim(),
    })

    setIsEditing(false)
  }


  const handleLogout = () => {
    logout()
  }


  return (
    <>
      <aside className="mp-sidebar">

        <div className="mp-sidebar-brand">

          <div className="mp-tennis-logo">
            <span className="mp-tennis-logo-line mp-tennis-logo-line-left" />
            <span className="mp-tennis-logo-line mp-tennis-logo-line-right" />
          </div>

          <div className="mp-brand-copy">

            <strong>
              MatchPoint
            </strong>

            <span>
              TRACK. ANALYSE. IMPROVE.
            </span>

          </div>

        </div>


        <nav
          className="mp-sidebar-navigation"
          aria-label="Main navigation"
        >

          {mainLinks.map(
            ({
              to,
              label,
              icon: Icon,
              navKey,
            }) => (

              <NavLink
                key={
                  navKey ?? to
                }
                to={to}
                end={
                  to === '/dashboard'
                }
                className={({
                  isActive,
                }) => [
                  'mp-nav-item',
                  (isActive || (label === 'Live Match' && /^\/match\/[^/]+\/live$/.test(pathname)))
                    ? 'mp-nav-item-active'
                    : '',
                ]
                  .filter(Boolean)
                  .join(' ')
                }
              >

                <span className="mp-nav-icon">
                  <Icon size={18} />
                </span>

                <span>
                  {label}
                </span>

              </NavLink>

            )
          )}


          <NavLink
            to="/notes"
            className={({ isActive }) => `mp-nav-item${isActive ? ' mp-nav-item-active' : ''}`}
          >
            <span className="mp-nav-icon">
              <NoteIcon size={18} />
            </span>

            <span>
              Coach Notes
            </span>
          </NavLink>


          <NavLink
            to="/training-focus"
            className={({ isActive }) => `mp-nav-item${isActive ? ' mp-nav-item-active' : ''}`}
          >
            <span className="mp-nav-icon">
              <TargetIcon size={18} />
            </span>

            <span>
              Training Focus
            </span>
          </NavLink>


          <NavLink
            to="/opponents"
            className={({ isActive }) => `mp-nav-item${isActive ? ' mp-nav-item-active' : ''}`}
          >
            <span className="mp-nav-icon">
              <OpponentsIcon
                size={18}
              />
            </span>

            <span>
              Opponents
            </span>
          </NavLink>

        </nav>


        <div className="mp-sidebar-player-art">

          <div className="mp-player-silhouette">

            <div className="mp-player-head" />

            <div className="mp-player-body" />

            <div className="mp-player-racket">
              <div className="mp-racket-head" />
              <div className="mp-racket-handle" />
            </div>

          </div>

          <span className="mp-player-message">
            Better
            <br />
            Players
            <br />
            Brighter
            <br />
            Journeys
          </span>

        </div>


        <div className="mp-sidebar-bottom">

          <button
            type="button"
            className="mp-sidebar-utility"
            onClick={toggleTheme}
            title={
              theme === 'dark'
                ? 'Switch to light mode'
                : 'Switch to dark mode'
            }
          >
            {theme === 'dark' ? (
              <SunIcon size={17} />
            ) : (
              <MoonIcon size={17} />
            )}

            <span>
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </span>
          </button>


          <button
            type="button"
            className="mp-sidebar-utility"
            disabled
            title="Settings are not available yet"
          >
            <SettingsIcon
              size={17}
            />

            <span>
              Settings
            </span>
          </button>


          <button
            type="button"
            className="mp-sidebar-utility"
            onClick={() => setHelpOpen(value => !value)}
            aria-expanded={helpOpen}
            aria-controls="sidebar-help"
          >
            <HelpIcon size={17} />

            <span>
              Help
            </span>
          </button>


          {helpOpen && (
            <div id="sidebar-help" className="mp-sidebar-help" role="region" aria-label={help.title}>
              <strong>{help.title}</strong>
              {help.steps.map(step => <p key={step}>{step}</p>)}
              <button type="button" onClick={() => setHelpOpen(false)}>Close help</button>
            </div>
          )}

          {user && (

            <div className="mp-sidebar-profile">

              <button
                type="button"
                className="mp-profile-main"
                onClick={() =>
                  setIsEditing(true)
                }
              >

                <div className="mp-profile-avatar">

                  {user.avatar ? (

                    <img
                      src={user.avatar}
                      alt=""
                    />

                  ) : (

                    <span>
                      {initials(
                        user.name
                      )}
                    </span>

                  )}

                </div>


                <div className="mp-profile-copy">

                  <strong>
                    {user.name}
                  </strong>

                  <span>
                    Coach
                  </span>

                </div>


                <span className="mp-profile-chevron">
                  ›
                </span>

              </button>


              <button
                type="button"
                className="mp-profile-logout"
                onClick={
                  handleLogout
                }
                aria-label="Log out"
                title="Log out"
              >
                <LogoutIcon
                  size={17}
                />
              </button>

            </div>

          )}

        </div>

      </aside>


      {isEditing && user && (

        <div
          className="mp-profile-modal-backdrop"
          onClick={() =>
            setIsEditing(false)
          }
        >

          <div
            className="mp-profile-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="mp-profile-modal-header">

              <div>

                <span className="mp-modal-eyebrow">
                  MATCHPOINT PROFILE
                </span>

                <h3>
                  Edit Coach Profile
                </h3>

              </div>


              <button
                type="button"
                className="mp-modal-close"
                onClick={() =>
                  setIsEditing(false)
                }
                aria-label="Close profile editor"
              >
                ×
              </button>

            </div>


            <div className="mp-profile-photo-picker">

              <div className="mp-modal-avatar">

                {draftAvatar ? (

                  <img
                    src={draftAvatar}
                    alt="Coach preview"
                  />

                ) : (

                  <span>
                    {initials(
                      draftName ||
                        user.name
                    )}
                  </span>

                )}

              </div>


              <div>

                <strong>
                  Profile photo
                </strong>

                <p>
                  Choose a photo for your MatchPoint profile.
                </p>

                <label
                  className="mp-photo-upload"
                  htmlFor="coach-photo-upload"
                >
                  Change Photo
                </label>

                <input
                  id="coach-photo-upload"
                  type="file"
                  accept="image/*"
                  onChange={
                    handleAvatarChange
                  }
                />

              </div>

            </div>


            <div className="mp-profile-form-grid">

              <label>

                <span>
                  Coach Name
                </span>

                <input
                  value={draftName}
                  onChange={(
                    event
                  ) =>
                    setDraftName(
                      event.target.value
                    )
                  }
                />

              </label>


              <label>

                <span>
                  Email
                </span>

                <input
                  type="email"
                  value={draftEmail}
                  onChange={(
                    event
                  ) =>
                    setDraftEmail(
                      event.target.value
                    )
                  }
                />

              </label>


              <label>

                <span>
                  Phone
                </span>

                <input
                  type="tel"
                  value={draftPhone}
                  onChange={(
                    event
                  ) =>
                    setDraftPhone(
                      event.target.value
                    )
                  }
                  placeholder="+27 00 000 0000"
                />

              </label>


              <label>

                <span>
                  Role
                </span>

                <input
                  value={draftRole}
                  onChange={(
                    event
                  ) =>
                    setDraftRole(
                      event.target.value
                    )
                  }
                  placeholder="Coach"
                />

              </label>


              <label className="mp-profile-notes">

                <span>
                  Quick Notes
                </span>

                <textarea
                  value={
                    draftQuickNotes
                  }
                  onChange={(
                    event
                  ) =>
                    setDraftQuickNotes(
                      event.target.value
                    )
                  }
                  rows={4}
                  placeholder="Add important coaching notes..."
                />

              </label>

            </div>


            <div className="mp-profile-modal-actions">

              <button
                type="button"
                className="mp-modal-secondary"
                onClick={() =>
                  setIsEditing(false)
                }
              >
                Cancel
              </button>

              <button
                type="button"
                className="mp-modal-primary"
                onClick={
                  handleSaveProfile
                }
              >
                Save Changes
              </button>

            </div>

          </div>

        </div>

      )}

    </>
  )
}
