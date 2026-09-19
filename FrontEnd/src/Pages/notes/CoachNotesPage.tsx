import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { getNotes, createNote, updateNote, deleteNote, type CoachNote } from '../../services/noteService'
import { getPlayers, type Player } from '../../services/playerService'
import { getMatches, type Match } from '../../services/matchService'
import PageHelp from '../../routes/PageHelp'
import { FirstVisitTutorial } from '../../Components/common/FirstVisitTutorial'
import './CoachNotesPage.css'

const categories = ['Serve', 'Return', 'Movement', 'Rally', 'Tactics', 'Mental', 'Training']
const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'Unable to complete the request. Please try again.'
const blank = { player: '', match: '', category: '', note: '' }
function dateLabel(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function CoachNotesPage() {
  const [notes, setNotes] = useState<CoachNote[]>([])
  const [players, setPlayers] = useState<Player[]>([])
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reload, setReload] = useState(0)
  const [playerFilter, setPlayerFilter] = useState('')
  const [matchFilter, setMatchFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [search, setSearch] = useState('')
  const [editor, setEditor] = useState<CoachNote | 'new' | null>(null)
  const [draft, setDraft] = useState(blank)
  const [deleting, setDeleting] = useState<CoachNote | null>(null)
  const [saving, setSaving] = useState(false)
  const busy = useRef(false)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const editorHeading = useRef<HTMLHeadingElement>(null)
  const deleteHeading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    let current = true
    setLoading(true)
    setLoadError('')
    Promise.all([getNotes(), getPlayers(), getMatches()]).then(([rows, roster, games]) => {
      if (!current) return
      setNotes(rows); setPlayers(roster); setMatches(games)
    }).catch(error => { if (current) setLoadError(errorMessage(error)) })
      .finally(() => { if (current) setLoading(false) })
    return () => { current = false }
  }, [reload])

  useEffect(() => {
    if (editor) editorHeading.current?.focus()
    if (deleting) deleteHeading.current?.focus()
  }, [editor, deleting])

  const playerName = (id: number) => {
    const player = players.find(row => row.id === id)
    return player ? `${player.first_name} ${player.last_name}` : `Player #${id}`
  }
  const matchName = (match: Match) => `vs ${match.opponent_name} · ${match.match_date ? dateLabel(match.match_date + 'T12:00:00') : `Match #${match.id}`}`
  const categoryOptions = [...new Set([...categories, ...notes.map(note => note.category).filter((value): value is string => !!value)])].sort()
  const filterMatches = matches.filter(match => !playerFilter || String(match.player_id) === playerFilter)
  const visible = notes.filter(note => {
    const match = matches.find(match => match.id === note.match_id)
    const text = [note.note, note.category, playerName(note.player_id), match?.opponent_name].join(' ').toLowerCase()
    return (!playerFilter || String(note.player_id) === playerFilter)
      && (!matchFilter || (matchFilter === 'general' ? note.match_id === null : String(note.match_id) === matchFilter))
      && (!categoryFilter || (categoryFilter === '__none' ? !note.category : note.category === categoryFilter))
      && text.includes(search.trim().toLowerCase())
  }).sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id)

  function resetFilters() { setPlayerFilter(''); setMatchFilter(''); setCategoryFilter(''); setSearch('') }
  function openEditor(note: CoachNote | 'new') {
    setEditor(note); setDeleting(null); setFormError(''); setNotice('')
    setDraft(note === 'new'
      ? { ...blank, player: playerFilter || String(players[0]?.id ?? ''), match: playerFilter && matchFilter !== 'general' ? matchFilter : '' }
      : { player: String(note.player_id), match: note.match_id === null ? '' : String(note.match_id), category: note.category ?? '', note: note.note })
  }
  async function save(event: FormEvent) {
    event.preventDefault()
    if (!editor || busy.current) return
    if (!draft.note.trim()) { setFormError('Enter a note before saving.'); return }
    if (!players.some(player => String(player.id) === draft.player)) { setFormError('Select a player.'); return }
    if (draft.match && !matches.some(match => String(match.id) === draft.match && String(match.player_id) === draft.player)) {
      setFormError('Choose a match belonging to the selected player.'); return
    }
    busy.current = true; setSaving(true); setFormError('')
    const data = { player_id: Number(draft.player), match_id: draft.match ? Number(draft.match) : null, category: draft.category.trim() || null, note: draft.note.trim() }
    try {
      const saved = editor === 'new' ? await createNote(data) : await updateNote(editor.id, data)
      setNotes(rows => [saved, ...rows.filter(row => row.id !== saved.id)])
      setEditor(null); resetFilters(); setNotice('Note saved.')
    } catch (error) { setFormError(errorMessage(error)) }
    finally { busy.current = false; setSaving(false) }
  }
  async function remove() {
    if (!deleting || busy.current) return
    busy.current = true; setSaving(true); setFormError('')
    try {
      await deleteNote(deleting.id)
      setNotes(rows => rows.filter(row => row.id !== deleting.id))
      setDeleting(null); setNotice('Note deleted.')
    } catch (error) { setFormError(errorMessage(error)) }
    finally { busy.current = false; setSaving(false) }
  }

  return <div className="coach-notes-page">
    <header className="cn-header"><div><span className="cn-eyebrow">COACHING JOURNAL</span><h1>Coach Notes</h1><p>Capture observations from matches and training.</p></div><PageHelp /></header>
    <FirstVisitTutorial
      pageKey="coach-notes"
      title="Your coaching journal"
      description="Capture observations from matches and training, tagged by player, match and category. Filter and search to find a note again, or open a player's profile to see their notes in context."
      screenshot="/tutorial/coach-notes.png"
    />
    <div className="cn-toolbar">
      <select aria-label="Filter by player" value={playerFilter} onChange={event => { setPlayerFilter(event.target.value); setMatchFilter('') }}><option value="">All Players</option>{players.map(player => <option key={player.id} value={player.id}>{playerName(player.id)}</option>)}</select>
      <select aria-label="Filter by match" value={matchFilter} onChange={event => setMatchFilter(event.target.value)}><option value="">All Matches</option><option value="general">General / training notes</option>{filterMatches.map(match => <option key={match.id} value={match.id}>{playerName(match.player_id)} · {matchName(match)}</option>)}</select>
      <select aria-label="Filter by category" value={categoryFilter} onChange={event => setCategoryFilter(event.target.value)}><option value="">All Categories</option><option value="__none">Uncategorised</option>{categoryOptions.map(category => <option key={category}>{category}</option>)}</select>
      <input type="search" aria-label="Search notes" placeholder="Search notes…" value={search} onChange={event => setSearch(event.target.value)} />
      <button className="cn-primary" disabled={loading || !!loadError || !players.length || saving} onClick={() => openEditor('new')}>+ Add Note</button>
    </div>
    {notice && <p className="cn-success" role="status">{notice}</p>}
    {editor && <section className="cn-panel" aria-labelledby="cn-editor"><h2 id="cn-editor" ref={editorHeading} tabIndex={-1}>{editor === 'new' ? 'Add coach note' : 'Edit coach note'}</h2><form onSubmit={save}><fieldset disabled={saving}>
      <div className="cn-form-grid">
        <label>Player<select required value={draft.player} onChange={event => setDraft({ ...draft, player: event.target.value, match: '' })}><option value="">Select player</option>{players.map(player => <option key={player.id} value={player.id}>{playerName(player.id)}</option>)}</select></label>
        <label>Match<select value={draft.match} onChange={event => setDraft({ ...draft, match: event.target.value })}><option value="">General / training note</option>{matches.filter(match => String(match.player_id) === draft.player).map(match => <option key={match.id} value={match.id}>{matchName(match)}</option>)}</select></label>
        <label>Category<input list="cn-categories" maxLength={100} placeholder="e.g. Serve" value={draft.category} onChange={event => setDraft({ ...draft, category: event.target.value })} /><datalist id="cn-categories">{categoryOptions.map(category => <option key={category} value={category} />)}</datalist></label>
      </div>
      <label>Note<textarea required maxLength={5000} rows={5} placeholder="What did you observe, and what should the player work on?" value={draft.note} onChange={event => setDraft({ ...draft, note: event.target.value })} /></label>
      <small>{draft.note.length} / 5000 characters</small>
      {formError && <p className="cn-error" role="alert">{formError}</p>}
      <div className="cn-actions"><button className="cn-primary" type="submit">{saving ? 'Saving…' : 'Save note'}</button><button type="button" onClick={() => setEditor(null)}>Cancel</button></div>
    </fieldset></form></section>}
    {deleting && <section className="cn-panel" aria-labelledby="cn-delete"><h2 id="cn-delete" ref={deleteHeading} tabIndex={-1}>Delete note for {playerName(deleting.player_id)}?</h2><p className="cn-note-preview">{deleting.note}</p><p>This note will be permanently deleted.</p>{formError && <p className="cn-error" role="alert">{formError}</p>}<div className="cn-actions"><button className="cn-danger" disabled={saving} onClick={remove}>{saving ? 'Deleting…' : 'Delete note'}</button><button disabled={saving} onClick={() => setDeleting(null)}>Cancel</button></div></section>}
    {loading ? <p role="status">Loading coach notes…</p> : loadError ? <section className="cn-panel" role="alert"><p className="cn-error">{loadError}</p><button onClick={() => setReload(value => value + 1)}>Retry</button></section> : <section className="cn-panel cn-results" aria-label="Coach notes">
      <div className="cn-result-heading"><span>{visible.length} {visible.length === 1 ? 'note' : 'notes'}</span>{(playerFilter || matchFilter || categoryFilter || search) && <button onClick={resetFilters}>Clear filters</button>}</div>
      {!players.length ? <div className="cn-empty"><h2>Add your first player</h2><p>Coach notes belong to a player, with an optional match.</p><Link to="/players">Go to Players</Link></div> : !visible.length ? <div className="cn-empty"><h2>{notes.length ? 'No matching notes' : 'Your coaching journal starts here'}</h2><p>{notes.length ? 'Adjust the filters or search to find your notes.' : 'Use Add Note to capture an observation from a match or training session.'}</p></div> : <div className="cn-table-scroll"><table><thead><tr>{['Date', 'Player', 'Match', 'Category', 'Note', 'Actions'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead><tbody>{visible.map(note => {
        const match = matches.find(match => match.id === note.match_id)
        return <tr key={note.id}><td>{dateLabel(note.created_at)}</td><td><Link to={`/players/${note.player_id}`}>{playerName(note.player_id)}</Link></td><td>{match ? matchName(match) : note.match_id ? `Match #${note.match_id}` : 'General / training'}</td><td><span className="cn-category">{note.category || 'Uncategorised'}</span></td><td className="cn-note-text">{note.note}</td><td><div className="cn-actions"><button disabled={saving} aria-label={`Edit note for ${playerName(note.player_id)} from ${dateLabel(note.created_at)}`} onClick={() => openEditor(note)}>Edit</button><button disabled={saving} aria-label={`Delete note for ${playerName(note.player_id)} from ${dateLabel(note.created_at)}`} onClick={() => { setDeleting(note); setEditor(null); setFormError(''); setNotice('') }}>Delete</button></div></td></tr>
      })}</tbody></table></div>}
    </section>}
  </div>
}
