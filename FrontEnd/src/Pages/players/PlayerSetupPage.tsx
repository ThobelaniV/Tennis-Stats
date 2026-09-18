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
import { FirstVisitTutorial } from '../../Components/common/FirstVisitTutorial'
import PageHelp from '../../routes/PageHelp'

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
import { adaptBackendPlayer } from '../../utils/backendMatch'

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


type PlayerFilterField = 'all' | 'gender' | 'handedness' | 'winRate' | 'age' | 'height'

type ActivePlayerFilter = {
  field: PlayerFilterField
  value: string
}

export function PlayerSetupPage() {
  // The roster talks to the backend; DataContext is the separate local store
  // that the analytics/dashboard pages read. Keep it in sync on create/delete.
  const { removePlayer, upsertPlayer, matches } = useData()

  const [players, setPlayers] = useState<Player[]>([])
  const [form, setForm] = useState(emptyForm)

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [error, setError] = useState('')

  const [filterField, setFilterField] =
    useState<PlayerFilterField>('all')

  const [filterValue, setFilterValue] = useState('')

  const [activeFilter, setActiveFilter] = useState<ActivePlayerFilter>({
    field: 'all',
    value: '',
  })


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

      const createdPlayer = await createPlayer({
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

      // Seed the new player into the shared store immediately -- otherwise
      // Dashboard/Analytics/Player Analytics won't see it until they happen
      // to force their own refetch or the page is reloaded.
      upsertPlayer(adaptBackendPlayer(createdPlayer))

      setForm(emptyForm)

      await loadPlayers()
    } catch (err) {
      console.error(err)

      setError('Could not create player.')
    } finally {
      setSubmitting(false)
    }
  }


  const getPlayerWinRate = (playerId: number) => {
    const playerMatches = matches.filter(
      (match) =>
        match.status === 'completed' &&
        (match.playerAId === String(playerId) || match.playerBId === String(playerId))
    )

    if (playerMatches.length === 0) {
      return 0
    }

    const wins = playerMatches.filter((match) => {
      const isA = match.playerAId === String(playerId)
      return (isA && match.state.winner === 'A') || (!isA && match.state.winner === 'B')
    }).length

    return wins / playerMatches.length
  }


  const visiblePlayers = players.filter((player) => {
    const field = activeFilter.field
    const value = activeFilter.value

    if (field === 'all') {
      return true
    }

    if (field === 'gender') {
      return !value || player.sex === value
    }

    if (field === 'handedness') {
      return !value || player.handedness === value
    }

    if (field === 'age') {
      if (!value) {
        return true
      }

      const targetAge = Number(value)
      return Number.isFinite(targetAge) && player.age === targetAge
    }

    if (field === 'height') {
      if (!value) {
        return true
      }

      const targetHeight = Number(value)
      return Number.isFinite(targetHeight) && player.height === targetHeight
    }

    if (field === 'winRate') {
      if (!value) {
        return true
      }

      const winRate = getPlayerWinRate(player.id)

      switch (value) {
        case '0-25':
          return winRate >= 0 && winRate < 0.25
        case '25-50':
          return winRate >= 0.25 && winRate < 0.5
        case '50-75':
          return winRate >= 0.5 && winRate < 0.75
        case '75-100':
          return winRate >= 0.75
        default:
          return true
      }
    }

    return true
  })


  const handleSearch = () => {
    setActiveFilter({
      field: filterField,
      value: filterValue,
    })
  }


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

        <PageHelp />
      </header>

      <FirstVisitTutorial
        pageKey="players"
        title="Your roster"
        description="Add a player with the form below -- name, age, handedness, sex and an optional photo. Click any player card to open their full profile: form guide, performance stats, recent games and coaching notes."
        screenshot="/tutorial/players.png"
      />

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

          <div className="players-filter-bar">
            <select
              className="player-filter"
              aria-label="Choose player filter category"
              value={filterField}
              onChange={(e) => {
                const nextField = e.target.value as PlayerFilterField
                setFilterField(nextField)
                setFilterValue('')
              }}
            >
              <option value="all">All players</option>
              <option value="gender">Gender</option>
              <option value="handedness">Handedness</option>
              <option value="winRate">Win rate</option>
              <option value="age">Age</option>
              <option value="height">Height</option>
            </select>

            {filterField === 'gender' && (
              <select
                className="player-filter player-filter-value"
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            )}

            {filterField === 'handedness' && (
              <select
                className="player-filter player-filter-value"
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
              >
                <option value="">Select handedness</option>
                <option value="Right">Right-handed</option>
                <option value="Left">Left-handed</option>
              </select>
            )}

            {filterField === 'winRate' && (
              <select
                className="player-filter player-filter-value"
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
              >
                <option value="">Select win rate</option>
                <option value="75-100">75% to 100%</option>
                <option value="50-75">50% to 75%</option>
                <option value="25-50">25% to 50%</option>
                <option value="0-25">0% to 25%</option>
              </select>
            )}

            {(filterField === 'age' || filterField === 'height') && (
              <input
                className="player-filter player-filter-input"
                type="number"
                min={0}
                placeholder={filterField === 'age' ? 'Age' : 'Height (cm)'}
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
              />
            )}

            <button
              type="button"
              className="btn-primary player-search-btn"
              onClick={handleSearch}
            >
              Search
            </button>
          </div>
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
                      <span
                        className="handedness-symbol"
                        aria-label={`${player.handedness}-handed`}
                        title={`${player.handedness}-handed`}
                      >
                        <span aria-hidden="true">✋</span>
                        <strong>
                          {player.handedness === 'Right' ? 'R' : 'L'}
                        </strong>
                      </span>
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
