import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'

import { Card } from '../../Components/dashboard/Card'
import { PlayersIcon } from '../../Components/dashboard/icons'

import {
  createPlayer,
  getPlayers,
  type Player,
} from '../../services/playerService'

import './PlayerSetupPage.css'


const emptyForm = {
  name: '',
  surname: '',
  age: '',
}


export function PlayerSetupPage() {
  const [players, setPlayers] = useState<Player[]>([])
  const [form, setForm] = useState(emptyForm)

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')


  const loadPlayers = async () => {
    try {
      setError('')

      const data = await getPlayers()

      setPlayers(data)
    } catch (err) {
      console.error(err)

      setError('Could not load players from the server.')
    } finally {
      setLoading(false)
    }
  }


  useEffect(() => {
    loadPlayers()
  }, [])


  const updateField =
    (field: keyof typeof emptyForm) =>
    (e: ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({
        ...prev,
        [field]: e.target.value,
      }))
    }


  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    const firstName = form.name.trim()
    const lastName = form.surname.trim()

    if (!firstName || !lastName || !form.age) {
      setError('Name, surname and age are required.')
      return
    }

    try {
      setSubmitting(true)
      setError('')

      await createPlayer({
        first_name: firstName,
        last_name: lastName,
        age: Number(form.age),
      })

      setForm(emptyForm)

      await loadPlayers()
    } catch (err) {
      console.error(err)

      setError('Could not create player.')
    } finally {
      setSubmitting(false)
    }
  }


  return (
    <div className="page">

      <header className="page-header">
        <div>
          <h1>Players</h1>

          <p className="page-subtitle">
            Add the players you coach or track.
          </p>
        </div>
      </header>


      <Card>
        <form
          className="inline-form"
          onSubmit={handleSubmit}
        >

          <div className="inline-form-top">

            <div
              className="form-field"
              style={{ flex: 1 }}
            >
              <label htmlFor="player-name">
                Name
              </label>

              <input
                id="player-name"
                value={form.name}
                onChange={updateField('name')}
                placeholder="First name"
                required
              />
            </div>


            <div
              className="form-field"
              style={{ flex: 1 }}
            >
              <label htmlFor="player-surname">
                Surname
              </label>

              <input
                id="player-surname"
                value={form.surname}
                onChange={updateField('surname')}
                placeholder="Surname"
                required
              />
            </div>

          </div>


          <div className="form-grid">

            <div className="form-field">
              <label htmlFor="player-age">
                Age
              </label>

              <input
                id="player-age"
                type="number"
                min={1}
                value={form.age}
                onChange={updateField('age')}
                placeholder="Age"
                required
              />
            </div>

          </div>


          {error && (
            <p className="error-message">
              {error}
            </p>
          )}


          <button
            className="btn-primary"
            type="submit"
            disabled={submitting}
          >
            {submitting
              ? 'Adding...'
              : 'Add player'}
          </button>

        </form>
      </Card>


      <Card>

        <h3 className="heading-icon">
          <PlayersIcon size={18} />

          Roster ({players.length})
        </h3>


        {loading && (
          <p className="empty-state">
            Loading players...
          </p>
        )}


        {!loading && players.length === 0 && (
          <p className="empty-state">
            No players yet. Add one above.
          </p>
        )}


        <ul className="roster-list">

          {players.map((player) => (

            <li key={player.id}>

              <div className="roster-row">

                <span className="avatar avatar-sm">
                  {player.first_name.charAt(0)}
                  {player.last_name.charAt(0)}
                </span>

                <span>
                  {player.first_name}{' '}
                  {player.last_name}
                </span>

              </div>

            </li>

          ))}

        </ul>

      </Card>

    </div>
  )
}