import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { initials } from '../utils/initials'
import { TennisBallIcon } from '../components/icons'

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('Coach Demo')
  const [email, setEmail] = useState('coach@matchpoint.demo')
  const [role, setRole] = useState('Head Coach')
  const [avatar, setAvatar] = useState<string | undefined>(undefined)

  if (user) return <Navigate to="/" replace />

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setAvatar(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    login({
      name: name.trim() || 'Coach Demo',
      email: email.trim() || 'coach@matchpoint.demo',
      role: role.trim() || 'Head Coach',
      avatar,
    })
    navigate('/')
  }

  return (
    <div className="auth-screen">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-brand">
          <span className="sidebar-brand-mark">
            <TennisBallIcon size={26} />
          </span>
          <h1>Tennis MatchPoint</h1>
        </div>
        <p className="auth-subtitle">Sign in to continue.</p>

        <div className="avatar-picker">
          <div className="avatar avatar-lg">
            {avatar ? <img src={avatar} alt="" /> : <span>{initials(name)}</span>}
          </div>
          <label className="avatar-upload-label">
            Profile picture (optional)
            <input type="file" accept="image/*" onChange={handleAvatarChange} />
          </label>
        </div>

        <label>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        </label>
        <label>
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" type="email" />
        </label>
        <label>
          Role
          <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Head Coach" />
        </label>
        <button className="btn-primary" type="submit">
          Sign in
        </button>
      </form>
    </div>
  )
}
