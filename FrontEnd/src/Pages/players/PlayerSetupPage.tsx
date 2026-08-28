import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../Components/dashboard/Card'
import { useData } from '../../context/DataContext'
import { PlayersIcon } from '../../Components/dashboard/icons'
import { initials } from '../../utils/initials'
// Player.name only holds the first name; fullName() joins it with the (optional)
// surname for display in the roster and everywhere else a player is shown.
import { fullName } from '../../utils/playerName'
import type { Handedness, Sex } from '../../types'
import './PlayerSetupPage.css'

// Empty/default shape for the add-player form, reused when resetting after submit.
const emptyForm = {
  name: '',
  surname: '',
  age: '',
  handedness: '' as Handedness | '',
  sex: '' as Sex | '',
  height: '',
}

export function PlayerSetupPage() {
  const { players, addPlayer, removePlayer, matches } = useData()
  // Every field is kept as a string in local state (even the numeric ones) so the
  // inputs stay simple controlled components; they're parsed/typed on submit.
  const [form, setForm] = useState(emptyForm)
  // Profile picture for the player being added, held as a base64 data URL so it
  // can be persisted straight into localStorage alongside the rest of the player record.
  const [photo, setPhoto] = useState<string | undefined>(undefined)
  // File inputs can't be cleared by setting a value, so bumping this key remounts
  // the input (and clears its displayed filename) after a successful submit.
  const [photoInputKey, setPhotoInputKey] = useState(0)

  const updateField = (field: keyof typeof emptyForm) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  // Reads the chosen image file and converts it to a data URL for preview + storage.
  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) {
      setPhoto(undefined)
      return
    }
    const reader = new FileReader()
    reader.onload = () => setPhoto(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmedName = form.name.trim()
    if (!trimmedName) return

    addPlayer({
      name: trimmedName,
      surname: form.surname.trim() || undefined,
      age: form.age ? Number(form.age) : undefined,
      handedness: form.handedness || undefined,
      sex: form.sex || undefined,
      height: form.height ? Number(form.height) : undefined,
      photo,
    })

    setForm(emptyForm)
    setPhoto(undefined)
    setPhotoInputKey((k) => k + 1)
  }

  // A player with recorded matches can't be removed, since deleting them would
  // orphan the playerAId/playerBId references on those matches.
  const playerHasMatches = (id: string) => matches.some((m) => m.playerAId === id || m.playerBId === id)

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Players</h1>
          <p className="page-subtitle">Add the players you coach or track.</p>
        </div>
      </header>

      {/* Add-player form: identity fields, physical profile, and an optional photo */}
      <Card>
        <form className="inline-form" onSubmit={handleSubmit}>
          <div className="inline-form-top">
            {/* Small circular preview of the chosen photo, falls back to a placeholder icon */}
            <div className="photo-picker-field">
              <label htmlFor="player-photo">Insert Picture</label>
              <label className="photo-picker" title="Add a profile picture">
                {photo ? (
                  <img src={photo} alt="" className="photo-picker-preview" />
                ) : (
                  <span className="photo-picker-placeholder">
                    <PlayersIcon size={18} />
                  </span>
                )}
                <input
                  id="player-photo"
                  key={photoInputKey}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  aria-label="Player profile picture"
                />
              </label>
            </div>

            <div className="form-field" style={{ flex: 1 }}>
              <label htmlFor="player-name">Name</label>
              <input
                id="player-name"
                value={form.name}
                onChange={updateField('name')}
                placeholder="First name"
                required
              />
            </div>

            <div className="form-field" style={{ flex: 1 }}>
              <label htmlFor="player-surname">Surname</label>
              <input id="player-surname" value={form.surname} onChange={updateField('surname')} placeholder="Surname" />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="player-age">Age</label>
              <input
                id="player-age"
                type="number"
                min={0}
                value={form.age}
                onChange={updateField('age')}
                placeholder="Age"
              />
            </div>

            <div className="form-field">
              <label htmlFor="player-height">Height (cm)</label>
              <input
                id="player-height"
                type="number"
                min={0}
                value={form.height}
                onChange={updateField('height')}
                placeholder="Height in cm"
              />
            </div>

            <div className="form-field">
              <label htmlFor="player-handedness">Handedness</label>
              <select id="player-handedness" value={form.handedness} onChange={updateField('handedness')}>
                <option value="">Select</option>
                <option value="Right">Right</option>
                <option value="Left">Left</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="player-sex">Sex</label>
              <select id="player-sex" value={form.sex} onChange={updateField('sex')}>
                <option value="">Select</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <button className="btn-primary" type="submit">
            Add player
          </button>
        </form>
      </Card>

      {/* Roster list; each entry shows the player's photo (or initials) and links to their analytics page */}
      <Card>
        <h3 className="heading-icon">
          <PlayersIcon size={18} />
          Roster ({players.length})
        </h3>
        {players.length === 0 && <p className="empty-state">No players yet. Add one above.</p>}
        <ul className="roster-list">
          {players.map((p) => (
            <li key={p.id}>
              <Link to={`/players/${p.id}`} className="roster-row">
                <span className="avatar avatar-sm">
                  {p.photo ? <img src={p.photo} alt="" /> : <span>{initials(fullName(p))}</span>}
                </span>
                {fullName(p)}
              </Link>
              <button
                className="btn-ghost btn-danger"
                onClick={() => removePlayer(p.id)}
                disabled={playerHasMatches(p.id)}
                title={playerHasMatches(p.id) ? 'Player has matches on record' : 'Remove player'}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
