import type { PointOutcome, Side } from '../types'

export function winnerFromOutcome(outcome: PointOutcome, committedBy: Side): Side {
  if (outcome === 'ace' || outcome === 'winner') return committedBy
  return committedBy === 'A' ? 'B' : 'A'
}

export interface OutcomeMeta {
  key: PointOutcome
  label: string
  className: string
  description: string
}

export const POINT_OUTCOMES: OutcomeMeta[] = [
  { key: 'ace', label: 'Ace', className: 'outcome-ace', description: 'Unreturnable serve — point won' },
  { key: 'winner', label: 'Winner', className: 'outcome-winner', description: 'Clean winning shot — point won' },
  {
    key: 'forced_error',
    label: 'Forced Error',
    className: 'outcome-forced',
    description: "Error forced by opponent's pressure — point lost",
  },
  {
    key: 'unforced_error',
    label: 'Unforced Error',
    className: 'outcome-unforced',
    description: 'Unforced mistake — point lost',
  },
  {
    key: 'double_fault',
    label: 'Double Fault',
    className: 'outcome-doublefault',
    description: 'Two serve faults — point lost',
  },
]
