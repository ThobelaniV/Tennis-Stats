import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'

import { Link } from 'react-router-dom'

import { Card } from '../../Components/dashboard/Card'
import { PlayersIcon, TrashIcon } from '../../Components/dashboard/icons'
import { GenderIcon } from '../../Components/common/GenderIcon'

import {
  createPlayer,
  deletePlayer,
  getPlayers,
  type Player,
} from '../../services/playerService'

import {
  getMatches,
  deleteMatch,
} from '../../services/matchService'

import {
  getMatchPoints,
  deletePoint,
} from '../../services/pointService'

import { fileToResizedDataUrl } from '../../utils/imageResize'
import { useData } from '../../context/DataContext'

import './PlayerSetupPage.css'


const emptyForm = {
  name: '',
  surname: '',
  age: '',
  handedness: '',
  sex: '',
  height: '',
  photo: '',
}


export function PlayerSetupPage() {
  // The roster talks to the backend; DataContext is the separate local store
  // that the analytics/dashboard pages read. Keep it in sync on delete.
  const { removePlayer } = useData()

  const [players, setPlayers] = useState<Player[]>([])
  const [form, setForm] = useState(emptyForm)

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [error, setError] = useState('')

  const [filter, setFilter] =
    useState<'all' | 'Male' | 'Female' | 'Left' | 'Right'>('all')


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
    (
      e: ChangeEvent<
        HTMLInputElement | HTMLSelectElement
      >
    ) => {
      setForm((prev) => ({
        ...prev,
        [field]: e.target.value,
      }))
    }


  // Picked images are downscaled to a data URL so they can be stored as a
  // string and actually load later (a raw file path never would).
  const handlePhotoChange = async (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0]

    if (!file) {
      return
    }

    try {
      const dataUrl = await fileToResizedDataUrl(file)

      setForm((prev) => ({ ...prev, photo: dataUrl }))
    } catch (err) {
      console.error(err)

      setError('Could not read that image.')
    }
  }


  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    const firstName = form.name.trim()
    const lastName = form.surname.trim()

    if (!firstName || !lastName || !form.age) {
      setError('Name, surname and age are required.')
      return
    }

    const age = Number(form.age)
    const height = form.height
      ? Number(form.height)
      : null

    if (Number.isNaN(age) || age <= 0) {
      setError('Please enter a valid age.')
      return
    }

    if (
      height !== null &&
      (Number.isNaN(height) || height <= 0)
    ) {
      setError('Please enter a valid height.')
      return
    }

    try {
      setSubmitting(true)
      setError('')

      await createPlayer({
        first_name: firstName,
        last_name: lastName,
        age,
        handedness:
          form.handedness.trim() || null,
        sex:
          form.sex.trim() || null,
        height,
        photo:
          form.photo.trim() || null,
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


  const visiblePlayers = players.filter((player) => {
    if (filter === 'all') {
      return true
    }

    if (filter === 'Male' || filter === 'Female') {
      return player.sex === filter
    }

    return player.handedness === filter
  })


  const handleDelete = async (
    playerId: number
  ) => {
    const confirmed = window.confirm(
      'Delete this player? All of their matches and recorded stats will be permanently deleted too.'
    )

    if (!confirmed) {
      return
    }

    try {
      setDeletingId(playerId)
      setError('')

      // Delete every match this player owns first (points, then the match),
      // then the player. Missing rows (404) are ignored -- the goal is that
      // nothing of theirs is left behind.
      const theirMatches = (await getMatches()).filter(
        (match) => match.player_id === playerId
      )

      for (const match of theirMatches) {
        const points = await getMatchPoints(match.id)

        await Promise.all(
          points.map(async (point) => {
            try {
              await deletePoint(point.id)
            } catch (pointError) {
              console.error(pointError)
            }
          })
        )

        await deleteMatch(match.id)
      }

      await deletePlayer(playerId)

      setPlayers((currentPlayers) =>
        currentPlayers.filter(
          (player) => player.id !== playerId
        )
      )

      // Also purge the local DataContext copy (and their matches) so the
      // player stops appearing on the analytics/dashboard pages.
      removePlayer(String(playerId))
    } catch (err) {
      console.error(err)

      setError('Could not fully delete the player. Some of their data may remain -- please try again.')
    } finally {
      setDeletingId(null)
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

            <div className="photo-picker-field">
              <label htmlFor="player-photo">
                Picture
              </label>

              <label className="photo-picker">
                {form.photo ? (
                  <img
                    className="photo-picker-preview"
                    src={form.photo}
                    alt="Player preview"
                  />
                ) : (
                  <span className="photo-picker-placeholder">
                    +
                  </span>
                )}

                <input
                  id="player-photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                />
              </label>
            </div>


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


            <div className="form-field">
              <label htmlFor="player-handedness">
                Handedness
              </label>

              <select
                id="player-handedness"
                value={form.handedness}
                onChange={updateField('handedness')}
              >
                <option value="">
                  Select handedness
                </option>

                <option value="Right">
                  Right-handed
                </option>

                <option value="Left">
                  Left-handed
                </option>
              </select>
            </div>


            <div className="form-field">
              <label htmlFor="player-sex">
                Sex
              </label>

              <select
                id="player-sex"
                value={form.sex}
                onChange={updateField('sex')}
              >
                <option value="">
                  Select
                </option>

                <option value="Male">
                  Male
                </option>

                <option value="Female">
                  Female
                </option>
              </select>
            </div>


            <div className="form-field">
              <label htmlFor="player-height">
                Height (cm)
              </label>

              <input
                id="player-height"
                type="number"
                min={1}
                value={form.height}
                onChange={updateField('height')}
                placeholder="e.g. 183"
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

        <div className="players-list-head">
          <h3 className="heading-icon">
            <PlayersIcon size={18} />

            Players ({visiblePlayers.length})
          </h3>

          <select
            className="player-filter"
            aria-label="Filter players"
            value={filter}
            onChange={(e) =>
              setFilter(e.target.value as typeof filter)
            }
          >
            <option value="all">All players</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Left">Left-handed</option>
            <option value="Right">Right-handed</option>
          </select>
        </div>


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


        {!loading &&
          players.length > 0 &&
          visiblePlayers.length === 0 && (
            <p className="empty-state">
              No players match this filter.
            </p>
          )}


        <ul className="player-card-grid">

          {visiblePlayers.map((player) => (

            <li key={player.id} className="player-card">

              <Link
                className="player-card-main"
                to={`/players/${player.id}`}
              >

                <RosterAvatar player={player} />

                <strong className="roster-name">
                  {player.first_name}{' '}
                  {player.last_name}
                  <GenderIcon sex={player.sex} size={15} />
                </strong>

                <span className="player-card-meta">
                  Age {player.age}

                  {player.handedness && (
                    <>
                      {' • '}
                      {player.handedness}-handed
                    </>
                  )}

                  {player.height && (
                    <>
                      {' • '}
                      {player.height} cm
                    </>
                  )}
                </span>

              </Link>


              <button
                type="button"
                className="player-delete-btn"
                disabled={deletingId === player.id}
                aria-label={`Delete ${player.first_name} ${player.last_name}`}
                onClick={() =>
                  handleDelete(player.id)
                }
              >
                <TrashIcon size={15} />
                {deletingId === player.id
                  ? 'Deleting...'
                  : 'Delete'}
              </button>

            </li>

          ))}

        </ul>

      </Card>

    </div>
  )
}


// Roster thumbnail that quietly falls back to initials if the stored photo
// can't be loaded (e.g. an old file path rather than a real image).
function RosterAvatar({ player }: { player: Player }) {
  const [broken, setBroken] = useState(false)

  const fallbackInitials =
    player.first_name.charAt(0) + player.last_name.charAt(0)

  if (!player.photo || broken) {
    return (
      <span className="avatar avatar-sm">
        {fallbackInitials}
      </span>
    )
  }

  return (
    <img
      className="avatar avatar-sm"
      src={player.photo}
      alt={`${player.first_name} ${player.last_name}`}
      onError={() => setBroken(true)}
    />
  )
}
