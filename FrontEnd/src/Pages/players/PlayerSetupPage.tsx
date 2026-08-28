import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../Components/dashboard/Card'
import { useData } from '../../context/DataContext'
import { PlayersIcon } from '../../Components/dashboard/icons'
import { initials } from '../../utils/initials'
import './PlayerSetupPage.css'

export function PlayerSetupPage() {
  const { players, addPlayer, removePlayer, matches } = useData()
  // Controlled input for the "add player" form below.
  const [name, setName] = useState('')
  // Profile picture for the player being added, held as a base64 data URL so it
  // can be persisted straight into localStorage alongside the rest of the player record.
  const [photo, setPhoto] = useState<string | undefined>(undefined)
  // File inputs can't be cleared by setting a value, so bumping this key remounts
  // the input (and clears its displayed filename) after a successful submit.
  const [photoInputKey, setPhotoInputKey] = useState(0)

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
    const trimmed = name.trim()
    if (!trimmed) return
    addPlayer(trimmed, photo)
    setName('')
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

      {/* Add-player form: name, plus an optional profile picture upload */}
      <Card>
        <form className="inline-form" onSubmit={handleSubmit}>
          {/* Small circular preview of the chosen photo, falls back to a placeholder icon */}
          <label className="photo-picker" title="Add a profile picture">
            {photo ? (
              <img src={photo} alt="" className="photo-picker-preview" />
            ) : (
              <span className="photo-picker-placeholder">
                <PlayersIcon size={18} />
              </span>
            )}
            <input
              key={photoInputKey}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              aria-label="Player profile picture"
            />
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Player name"
            aria-label="Player name"
          />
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
                  {p.photo ? <img src={p.photo} alt="" /> : <span>{initials(p.name)}</span>}
                </span>
                {p.name}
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
