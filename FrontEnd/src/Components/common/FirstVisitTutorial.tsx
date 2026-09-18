import { useState } from 'react'
import { createPortal } from 'react-dom'
import './FirstVisitTutorial.css'

const STORAGE_KEY = 'matchpoint_tutorial_seen'

function readSeenPages(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

function markPageSeen(pageKey: string) {
  const seen = new Set(readSeenPages())
  seen.add(pageKey)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...seen]))
  } catch {
    // Ignore -- worst case the panel just reappears next visit.
  }
}

interface FirstVisitTutorialProps {
  // Unique per page (e.g. 'dashboard') -- once dismissed, that key is
  // recorded in localStorage and this page's panel never shows again on
  // this browser. There's no backend field for "has this coach seen the
  // tutorial", so this is a per-browser, not per-account, memory.
  pageKey: string
  title: string
  description: string
  screenshot: string
}

// A one-time "here's what this page does" popup for first-time use, shown
// once per page per browser as a centered modal over the page. Every main
// page renders its own instance, so a new coach sees one the first time
// they land on each page as they explore the app after creating an account.
export function FirstVisitTutorial({ pageKey, title, description, screenshot }: FirstVisitTutorialProps) {
  const [visible, setVisible] = useState(() => !readSeenPages().includes(pageKey))

  if (!visible) {
    return null
  }

  const dismiss = () => {
    markPageSeen(pageKey)
    setVisible(false)
  }

  // Rendered straight onto <body> rather than in place -- a page ancestor
  // (.app-content) uses backdrop-filter, which creates its own containing
  // block for `position: fixed` descendants. Left in place, the "fixed"
  // popup would only stay pinned to that scrolling box, not the viewport.
  return createPortal(
    <div className="page-tutorial-backdrop" onClick={dismiss}>
      <div className="page-tutorial" role="note" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="page-tutorial-close" onClick={dismiss} aria-label="Dismiss tutorial">
          ×
        </button>

        <div className="page-tutorial-image">
          <img src={screenshot} alt={`Screenshot of the ${title} page`} />
        </div>

        <div className="page-tutorial-body">
          <span className="page-tutorial-badge">First time here?</span>
          <h3>{title}</h3>
          <p>{description}</p>
          <button type="button" className="btn-primary page-tutorial-dismiss" onClick={dismiss}>
            Got it
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
