import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../Components/dashboard/Card'
import { useData } from '../../context/DataContext'
import { PlayersIcon } from '../../Components/dashboard/icons'
import './PlayerSetupPage.css'

export function PlayerSetupPage() {
  const { players, addPlayer, removePlayer, matches } = useData()
  // Controlled input for the "add player" form below.
  const [name, setName] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    addPlayer(trimmed)
    setName('')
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

      {/* Add-player form */}
      <Card>
        <form className="inline-form" onSubmit={handleSubmit}>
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

      {/* Roster list; each entry links to that player's analytics page */}
      <Card>
        <h3 className="heading-icon">
          <PlayersIcon size={18} />
          Roster ({players.length})
        </h3>
        {players.length === 0 && <p className="empty-state">No players yet. Add one above.</p>}
        <ul className="roster-list">
          {players.map((p) => (
            <li key={p.id}>
              <Link to={`/players/${p.id}`}>{p.name}</Link>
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
