import { useState, type ComponentType } from 'react'
import { Card } from '../dashboard/Card'
import type { IconProps } from '../dashboard/icons'
import './EditableNote.css'

// Shared editable-text block used for Suggested Training, Coach Note, and Match
// Notes: shows the saved text (or a placeholder) with an Edit button that swaps
// in a textarea + Save/Cancel. `bulleted` renders each non-empty line as a list
// item instead of one paragraph, for the training-notes case.
export function EditableNote({
  title,
  icon: Icon,
  value,
  placeholder,
  bulleted,
  onSave,
}: {
  title: string
  icon: ComponentType<IconProps>
  value: string
  placeholder: string
  bulleted?: boolean
  onSave: (value: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)

  const startEditing = () => {
    setDraft(value)
    setEditing(true)
  }

  const save = () => {
    onSave(draft.trim())
    setEditing(false)
  }

  const lines = value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  return (
    <Card>
      <div className="note-card-header">
        <h3 className="heading-icon">
          <Icon size={18} />
          {title}
        </h3>
        {!editing && (
          <button className="btn-ghost" onClick={startEditing}>
            Edit
          </button>
        )}
      </div>

      {editing ? (
        <>
          <textarea
            className="note-textarea"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={placeholder}
            rows={4}
          />
          <div className="note-actions">
            <button className="btn-ghost" onClick={() => setEditing(false)}>
              Cancel
            </button>
            <button className="btn-primary" onClick={save}>
              Save
            </button>
          </div>
        </>
      ) : lines.length === 0 ? (
        <p className="empty-state">{placeholder}</p>
      ) : bulleted ? (
        <ul className="note-bullets">
          {lines.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      ) : (
        <p className="note-text">{value}</p>
      )}
    </Card>
  )
}
