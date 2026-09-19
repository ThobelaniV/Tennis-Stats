import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { getTrainingFocus, createTrainingFocus, updateTrainingFocus, deleteTrainingFocus, type TrainingFocusItem } from '../../services/trainingFocusService'
import { getPlayers, type Player } from '../../services/playerService'
import { getMatches, type Match } from '../../services/matchService'
import PageHelp from '../../routes/PageHelp'
import { FirstVisitTutorial } from '../../Components/common/FirstVisitTutorial'
import '../notes/CoachNotesPage.css'
import './TrainingFocusPage.css'

const blank = { player: '', match: '', title: '', description: '' }
const errorText = (error: unknown) => error instanceof Error ? error.message : 'Unable to complete the request. Please try again.'

export default function TrainingFocusPage() {
  const [items, setItems] = useState<TrainingFocusItem[]>([])
  const [players, setPlayers] = useState<Player[]>([])
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reload, setReload] = useState(0)
  const [completed, setCompleted] = useState(false)
  const [playerFilter, setPlayerFilter] = useState('')
  const [search, setSearch] = useState('')
  const [editor, setEditor] = useState<TrainingFocusItem | 'new' | null>(null)
  const [deleting, setDeleting] = useState<TrainingFocusItem | null>(null)
  const [draft, setDraft] = useState(blank)
  const [saving, setSaving] = useState(false)
  const busy = useRef(false)
  const [formError, setFormError] = useState('')
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    let current = true
    setLoading(true); setLoadError('')
    Promise.all([getTrainingFocus(), getPlayers(), getMatches()]).then(([focus, roster, games]) => {
      if (current) { setItems(focus); setPlayers(roster); setMatches(games) }
    }).catch(error => { if (current) setLoadError(errorText(error)) })
      .finally(() => { if (current) setLoading(false) })
    return () => { current = false }
  }, [reload])

  useEffect(() => { heading.current?.focus() }, [editor, deleting])

  const playerName = (id: number) => {
    const player = players.find(player => player.id === id)
    return player ? `${player.first_name} ${player.last_name}` : `Player #${id}`
  }
  const matchLabel = (id: number | null) => {
    const match = matches.find(match => match.id === id)
    return match ? `vs ${match.opponent_name}${match.match_date ? ` · ${match.match_date}` : ''}` : id ? `Match #${id}` : 'General training'
  }
  const filtered = items.filter(item => (!playerFilter || String(item.player_id) === playerFilter)
    && `${item.title} ${item.description ?? ''} ${playerName(item.player_id)}`.toLowerCase().includes(search.trim().toLowerCase()))
  const visible = filtered.filter(item => item.completed === completed).sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id)

  function openEditor(item: TrainingFocusItem | 'new') {
    setEditor(item); setDeleting(null); setFormError(''); setActionError(''); setNotice('')
    setDraft(item === 'new' ? { ...blank, player: playerFilter || String(players[0]?.id ?? '') }
      : { player: String(item.player_id), match: item.match_id === null ? '' : String(item.match_id), title: item.title, description: item.description ?? '' })
  }
  function replaceItem(saved: TrainingFocusItem) {
    setItems(rows => [saved, ...rows.filter(item => item.id !== saved.id)])
  }
  async function save(event: FormEvent) {
    event.preventDefault()
    if (!editor || busy.current) return
    if (!draft.title.trim()) { setFormError('Enter a focus title.'); return }
    if (editor === 'new' && (!players.some(player => String(player.id) === draft.player)
      || (draft.match && !matches.some(match => String(match.id) === draft.match && String(match.player_id) === draft.player)))) {
      setFormError('Select a player and one of their matches, or choose general training.'); return
    }
    busy.current = true; setSaving(true); setFormError('')
    try {
      const data = { title: draft.title.trim(), description: draft.description.trim() || null }
      const saved = editor === 'new'
        ? await createTrainingFocus({ ...data, player_id: Number(draft.player), match_id: draft.match ? Number(draft.match) : null })
        : await updateTrainingFocus(editor.id, data)
      replaceItem(saved); setCompleted(saved.completed); setPlayerFilter(''); setSearch(''); setEditor(null); setNotice('Training focus saved.')
    } catch (error) { setFormError(errorText(error)) }
    finally { busy.current = false; setSaving(false) }
  }
  async function toggle(item: TrainingFocusItem) {
    if (busy.current) return
    busy.current = true; setSaving(true); setActionError(''); setNotice('')
    try {
      replaceItem(await updateTrainingFocus(item.id, { completed: !item.completed }))
      setNotice(item.completed ? 'Focus moved to Current Focus.' : 'Focus moved to Completed.')
    } catch (error) { setActionError(errorText(error)) }
    finally { busy.current = false; setSaving(false) }
  }
  async function remove() {
    if (!deleting || busy.current) return
    busy.current = true; setSaving(true); setFormError('')
    try {
      await deleteTrainingFocus(deleting.id)
      setItems(rows => rows.filter(item => item.id !== deleting.id)); setDeleting(null); setNotice('Training focus deleted.')
    } catch (error) { setFormError(errorText(error)) }
    finally { busy.current = false; setSaving(false) }
  }

  return <div className="coach-notes-page training-focus-page">
    <header className="cn-header"><div><span className="cn-eyebrow">FROM INSIGHT TO PRACTICE</span><h1>Training Focus</h1><p>Turn match insights into actionable training.</p></div><PageHelp /></header>
    <FirstVisitTutorial
      pageKey="training-focus"
      title="Turn insight into practice"
      description="Set a focus item for a player -- tied to a specific match or general training -- then mark it complete once it's been worked on. Current and completed items sit in their own tabs."
      screenshot="/tutorial/training-focus.png"
    />
    <div className="cn-toolbar"><select aria-label="Filter by player" value={playerFilter} onChange={event => setPlayerFilter(event.target.value)}><option value="">All Players</option>{players.map(player => <option key={player.id} value={player.id}>{playerName(player.id)}</option>)}</select><input type="search" aria-label="Search training focus" placeholder="Search training focus…" value={search} onChange={event => setSearch(event.target.value)} /><button className="cn-primary" disabled={loading || !!loadError || !players.length || saving} onClick={() => openEditor('new')}>+ Add Focus</button></div>
    <div className="tf-tabs" role="group" aria-label="Focus status"><button aria-pressed={!completed} onClick={() => setCompleted(false)}>Current Focus <span>{filtered.filter(item => !item.completed).length}</span></button><button aria-pressed={completed} onClick={() => setCompleted(true)}>Completed <span>{filtered.filter(item => item.completed).length}</span></button></div>
    {notice && <p className="cn-success" role="status">{notice}</p>}
    {actionError && <p className="cn-error" role="alert">{actionError}</p>}
    {editor && <section className="cn-panel" aria-labelledby="tf-editor"><h2 id="tf-editor" ref={heading} tabIndex={-1}>{editor === 'new' ? 'Add training focus' : 'Edit training focus'}</h2><form onSubmit={save}><fieldset disabled={saving}>
      {editor === 'new' ? <div className="cn-form-grid"><label>Player<select required value={draft.player} onChange={event => setDraft({ ...draft, player: event.target.value, match: '' })}><option value="">Select player</option>{players.map(player => <option key={player.id} value={player.id}>{playerName(player.id)}</option>)}</select></label><label>Match (optional)<select value={draft.match} onChange={event => setDraft({ ...draft, match: event.target.value })}><option value="">General training</option>{matches.filter(match => String(match.player_id) === draft.player).map(match => <option key={match.id} value={match.id}>{matchLabel(match.id)}</option>)}</select></label></div> : <p>{playerName(editor.player_id)} · {matchLabel(editor.match_id)}</p>}
      <label>Focus title<input required maxLength={200} placeholder="e.g. Improve second serve consistency" value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} /></label><label>Training plan<textarea rows={4} maxLength={2000} placeholder="Describe the observation and what to practise." value={draft.description} onChange={event => setDraft({ ...draft, description: event.target.value })} /></label><small>{draft.description.length} / 2000 characters</small>
      {formError && <p className="cn-error" role="alert">{formError}</p>}<div className="cn-actions"><button className="cn-primary" type="submit">{saving ? 'Saving…' : 'Save focus'}</button><button type="button" onClick={() => setEditor(null)}>Cancel</button></div>
    </fieldset></form></section>}
    {deleting && <section className="cn-panel" aria-labelledby="tf-delete"><h2 id="tf-delete" ref={heading} tabIndex={-1}>Delete training focus?</h2><p>{deleting.title} · {playerName(deleting.player_id)}</p><p>This focus item will be permanently deleted.</p>{formError && <p className="cn-error" role="alert">{formError}</p>}<div className="cn-actions"><button className="cn-danger" disabled={saving} onClick={remove}>{saving ? 'Deleting…' : 'Delete focus'}</button><button disabled={saving} onClick={() => setDeleting(null)}>Cancel</button></div></section>}
    {loading ? <p role="status">Loading training focus…</p> : loadError ? <section className="cn-panel" role="alert"><p className="cn-error">{loadError}</p><button onClick={() => setReload(value => value + 1)}>Retry</button></section> : !players.length ? <section className="cn-panel cn-empty"><h2>Add your first player</h2><p>Create a player to start planning their training.</p><Link to="/players">Go to Players</Link></section> : !visible.length ? <section className="cn-panel cn-empty"><h2>{search || playerFilter ? 'No matching focus items' : completed ? 'No completed focus items yet' : 'Plan the next step'}</h2><p>{completed ? 'Completed training focus items will appear here.' : 'Add a focus item with a clear goal for your player.'}</p>{(search || playerFilter) && <button onClick={() => { setSearch(''); setPlayerFilter('') }}>Clear filters</button>}</section> : <div className="tf-card-grid">{visible.map(item => <article className="cn-panel tf-card" key={item.id}>
      <span className={`tf-status${item.completed ? ' tf-status-done' : ''}`}>{item.completed ? 'Completed' : 'Current focus'}</span><h2>{item.title}</h2><dl><dt>Player</dt><dd><Link to={`/players/${item.player_id}`}>{playerName(item.player_id)}</Link></dd><dt>Match</dt><dd>{matchLabel(item.match_id)}</dd></dl><p className="tf-description">{item.description || 'No training plan added yet.'}</p><div className="cn-actions"><button className="cn-primary" disabled={saving} onClick={() => toggle(item)}>{item.completed ? 'Reopen focus' : 'Mark complete'}</button><button disabled={saving} onClick={() => openEditor(item)}>Edit</button><button disabled={saving} onClick={() => { setDeleting(item); setEditor(null); setFormError(''); setNotice('') }}>Delete</button></div>
    </article>)}</div>}
  </div>
}
