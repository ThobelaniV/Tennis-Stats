import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { getMatches, type Match } from '../../services/matchService'
import { deleteOpponent, getOpponentHistory, getOpponents, saveOpponent, type Opponent, type OpponentHistory, type OpponentInput } from '../../services/opponentService'
import PageHelp from '../../routes/PageHelp'
import { FirstVisitTutorial } from '../../Components/common/FirstVisitTutorial'
import './OpponentsPage.css'

const emptyDraft: OpponentInput = { name: '', handedness: null, notes: null }
const message = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong. Please try again.'
const dateLabel = (value: string | null) => {
  if (!value) return '—'
  const date = new Date(value.length === 10 ? `${value}T12:00:00` : value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function OpponentsPage() {
  const [opponents, setOpponents] = useState<Opponent[]>([])
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const [search, setSearch] = useState('')
  const [editor, setEditor] = useState<Opponent | 'new' | null>(null)
  const [draft, setDraft] = useState<OpponentInput>(emptyDraft)
  const [saving, setSaving] = useState(false)
  const busy = useRef(false)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [selected, setSelected] = useState<Opponent | null>(null)
  const [history, setHistory] = useState<OpponentHistory | null>(null)
  const [historyError, setHistoryError] = useState('')
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyRetry, setHistoryRetry] = useState(0)
  const [deleting, setDeleting] = useState<Opponent | null>(null)
  const nameInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let current = true
    setLoading(true)
    setError('')
    Promise.all([getOpponents(), getMatches()]).then(([rows, games]) => {
      if (current) { setOpponents(rows); setMatches(games) }
    }).catch(error => { if (current) setError(message(error)) })
      .finally(() => { if (current) setLoading(false) })
    return () => { current = false }
  }, [reload])

  useEffect(() => {
    if (editor) nameInput.current?.focus()
  }, [editor])

  useEffect(() => {
    setHistory(null)
    setHistoryError('')
    if (!selected) return
    const controller = new AbortController()
    setHistoryLoading(true)
    getOpponentHistory(selected.id, controller.signal).then(data => {
      if (!controller.signal.aborted) setHistory(data)
    }).catch(error => {
      if (!controller.signal.aborted) setHistoryError(message(error))
    }).finally(() => { if (!controller.signal.aborted) setHistoryLoading(false) })
    return () => controller.abort()
  }, [selected, historyRetry])

  function openEditor(opponent: Opponent | 'new') {
    setEditor(opponent)
    setDraft(opponent === 'new' ? emptyDraft : { name: opponent.name, handedness: opponent.handedness, notes: opponent.notes })
    setFormError('')
    setNotice('')
    setDeleting(null)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy.current || !editor) return
    if (!draft.name.trim()) { setFormError('Enter an opponent name.'); return }
    const duplicate = opponents.find(row => row.name.trim().toLowerCase() === draft.name.trim().toLowerCase() && (editor === 'new' || row.id !== editor.id))
    if (duplicate) { setFormError('An opponent with this name already exists. Edit their existing record instead.'); return }
    busy.current = true
    setSaving(true)
    setFormError('')
    try {
      const saved = await saveOpponent({ ...draft, name: draft.name.trim(), notes: draft.notes?.trim() || null }, editor === 'new' ? undefined : editor.id)
      setOpponents(rows => [...rows.filter(row => row.id !== saved.id), saved].sort((a, b) => a.name.localeCompare(b.name)))
      if (selected?.id === saved.id) setSelected(saved)
      setEditor(null)
      setNotice(editor === 'new' && (saved.notes !== (draft.notes?.trim() || null) || saved.handedness !== draft.handedness)
        ? 'An opponent with this name already exists. Their existing details were kept; use Edit to change them.'
        : 'Opponent saved.')
    } catch (error) { setFormError(message(error)) }
    finally { busy.current = false; setSaving(false) }
  }

  async function remove() {
    if (!deleting || busy.current) return
    busy.current = true
    setSaving(true)
    setFormError('')
    try {
      await deleteOpponent(deleting.id)
      setOpponents(rows => rows.filter(row => row.id !== deleting.id))
      if (selected?.id === deleting.id) setSelected(null)
      setDeleting(null)
      setNotice('Opponent deleted. Existing matches have been preserved.')
    } catch (error) { setFormError(message(error)) }
    finally { busy.current = false; setSaving(false) }
  }

  const visible = opponents.filter(row => row.name.toLowerCase().includes(search.trim().toLowerCase()))

  return (
    <div className="opponents-page">
      <header className="opponents-header">
        <div><span className="opponents-eyebrow">YOUR COMPETITION</span><h1>Opponents</h1><p>Manage your opponent records and analyse matchups.</p></div>
        <div className="opponents-tools">
          <input type="search" aria-label="Search opponents" placeholder="Search opponents…" value={search} onChange={event => setSearch(event.target.value)} />
          <button className="opponents-primary" disabled={saving} onClick={() => openEditor('new')}>+ Add Opponent</button>
          <PageHelp />
        </div>
      </header>
      <FirstVisitTutorial
        pageKey="opponents"
        title="Every opponent, in one record"
        description="Add opponents by hand or reuse them when creating a match. Track handedness and notes, then open any opponent to see their head-to-head history against your players."
        screenshot="/tutorial/opponents.png"
      />
      {notice && <p className="opponents-notice" role="status">{notice}</p>}
      {editor && <section className="opponents-panel" aria-labelledby="opponent-editor-title">
        <h2 id="opponent-editor-title">{editor === 'new' ? 'Add opponent' : 'Edit opponent'}</h2>
        <form onSubmit={submit}>
          <fieldset disabled={saving}>
            <div className="opponents-form-grid">
              <label>Name<input ref={nameInput} required maxLength={150} value={draft.name} onChange={event => setDraft({ ...draft, name: event.target.value })} /></label>
              <label>Handedness<select value={draft.handedness ?? ''} onChange={event => setDraft({ ...draft, handedness: event.target.value || null })}>
                <option value="">Not specified</option><option>Right</option><option>Left</option><option>Ambidextrous</option>
                {draft.handedness && !['Right', 'Left', 'Ambidextrous'].includes(draft.handedness) && <option>{draft.handedness}</option>}
              </select></label>
            </div>
            <label>Notes<textarea rows={3} maxLength={2000} value={draft.notes ?? ''} onChange={event => setDraft({ ...draft, notes: event.target.value })} /></label>
            {formError && <p role="alert" className="opponents-error">{formError}</p>}
            <div className="opponents-actions"><button type="submit" className="opponents-primary">{saving ? 'Saving…' : 'Save opponent'}</button><button type="button" onClick={() => setEditor(null)}>Cancel</button></div>
          </fieldset>
        </form>
      </section>}
      {deleting && <section className="opponents-panel" aria-label="Confirm deletion">
        <h2>Delete {deleting.name}?</h2><p>Existing matches will be kept, but their link to this opponent record will be removed.</p>
        {formError && <p role="alert" className="opponents-error">{formError}</p>}
        <div className="opponents-actions"><button className="opponents-danger" disabled={saving} onClick={remove}>{saving ? 'Deleting…' : 'Delete opponent'}</button><button disabled={saving} onClick={() => setDeleting(null)}>Cancel</button></div>
      </section>}
      {loading ? <p role="status">Loading opponents…</p> : error ? <div className="opponents-panel" role="alert"><p className="opponents-error">{error}</p><button onClick={() => setReload(value => value + 1)}>Retry</button></div> : <section className="opponents-panel opponents-list" aria-label="Opponent records">
        <div className="opponents-list-heading"><span>{visible.length} {visible.length === 1 ? 'opponent' : 'opponents'}</span><small>Wins and losses are from your players’ perspective.</small></div>
        {visible.length === 0 ? <div className="opponents-empty"><h2>{search ? 'No matching opponents' : 'Build your opponent roster'}</h2><p>{search ? 'Try another name or clear your search.' : 'Add an opponent to keep their details and match history together.'}</p>{search && <button onClick={() => setSearch('')}>Clear search</button>}</div> : <div className="opponents-table-scroll"><table>
          <thead><tr><th scope="col">Name</th><th scope="col">Handedness</th><th scope="col">Matches</th><th scope="col">Wins Against</th><th scope="col">Losses Against</th><th scope="col">Last Played</th><th scope="col">Actions</th></tr></thead>
          <tbody>{visible.map(opponent => {
            const games = matches.filter(match => match.opponent_id === opponent.id)
            const completed = games.filter(match => match.status === 'COMPLETED')
            const dates = completed.map(match => match.match_date || match.played_at).filter((date): date is string => !!date).sort()
            return <tr key={opponent.id} className={selected?.id === opponent.id ? 'is-selected' : ''}>
              <th scope="row"><button className="opponents-name" onClick={() => setSelected(opponent)} aria-label={`View history for ${opponent.name}`}>{opponent.name}</button></th>
              <td>{opponent.handedness || '—'}</td><td>{games.length}</td><td className="opponents-wins">{completed.filter(match => match.live_state?.winner === 'A').length}</td><td>{completed.filter(match => match.live_state?.winner === 'B').length}</td><td>{dateLabel(dates[dates.length - 1] ?? null)}</td>
              <td><div className="opponents-actions"><button disabled={saving} onClick={() => openEditor(opponent)} aria-label={`Edit ${opponent.name}`}>Edit</button><button disabled={saving} onClick={() => { setDeleting(opponent); setEditor(null); setFormError(''); setNotice('') }} aria-label={`Delete ${opponent.name}`}>Delete</button></div></td>
            </tr>
          })}</tbody>
        </table></div>}
      </section>}
      {selected && <section className="opponents-panel" aria-label={`History for ${selected.name}`}>
        <div className="opponents-list-heading"><h2>{selected.name} · Match history</h2><button onClick={() => setSelected(null)}>Close history</button></div>
        {selected.notes && <p className="opponents-notes">{selected.notes}</p>}
        {historyLoading ? <p role="status">Loading history…</p> : historyError ? <div role="alert"><p className="opponents-error">{historyError}</p><button onClick={() => setHistoryRetry(value => value + 1)}>Retry history</button></div> : history && (history.matches.length === 0 ? <p>No matches linked to this opponent yet.</p> : <ul className="opponents-history">{history.matches.map(match => <li key={match.id}><Link to={match.status === 'COMPLETED' ? `/analytics/${match.id}` : `/match/${match.id}/live`}>Match #{match.id}</Link><span>{dateLabel(match.match_date)} · {match.court_surface} · {match.match_type}</span><span>{match.status.toLowerCase().replace(/_/g, ' ')}</span></li>)}</ul>)}
      </section>}
    </div>
  )
}

