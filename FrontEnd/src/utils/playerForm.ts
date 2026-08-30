import type { Match } from '../types'

export type FormTone = 'hot' | 'good' | 'mixed' | 'cold' | 'unknown'

export interface PlayerForm {
  // Recent completed results, oldest -> most recent (max 5). true = win.
  results: boolean[]
  // Short headline a coach can read at a glance, e.g. "Unplayable form".
  label: string
  // A sentence expanding on the headline.
  description: string
  tone: FormTone
}

const MAX_RESULTS = 5

// Reads a player's recent decided matches into a form headline + blurb. The
// buckets are deliberately opinionated so the wording changes meaningfully
// between a hot streak, a wobble and a slump.
export function computePlayerForm(playerId: string, matches: Match[]): PlayerForm {
  const decided = matches
    .filter(
      (m) =>
        m.status === 'completed' &&
        (m.playerAId === playerId || m.playerBId === playerId) &&
        (m.state.winner === 'A' || m.state.winner === 'B'),
    )
    .slice()
    .sort((a, b) => (a.playedAt < b.playedAt ? 1 : -1)) // most recent first

  // Oldest -> newest, capped, for the left-to-right strip.
  const results = decided
    .slice(0, MAX_RESULTS)
    .map((m) => {
      const isA = m.playerAId === playerId
      return (isA && m.state.winner === 'A') || (!isA && m.state.winner === 'B')
    })
    .reverse()

  if (results.length === 0) {
    return {
      results,
      label: 'No form yet',
      description:
        'There are no completed matches to read form from. Play a few and a picture will build here.',
      tone: 'unknown',
    }
  }

  const wins = results.filter(Boolean).length
  const ratio = wins / results.length

  // Current streak, measured from the most recent result backwards.
  const newestFirst = [...results].reverse()
  let streak = 1
  for (let i = 1; i < newestFirst.length; i += 1) {
    if (newestFirst[i] === newestFirst[0]) streak += 1
    else break
  }
  const onWinStreak = newestFirst[0] === true
  const onLossStreak = newestFirst[0] === false

  if (onWinStreak && streak >= 3) {
    return {
      results,
      label: 'Unplayable form',
      description: `On a ${streak}-match winning run and brushing opponents aside. Whoever comes next has a real problem.`,
      tone: 'hot',
    }
  }

  if (ratio >= 0.8) {
    return {
      results,
      label: 'Imperious form',
      description: `${wins} of the last ${results.length} won and rarely troubled. Everything is clicking right now.`,
      tone: 'hot',
    }
  }

  if (ratio >= 0.6) {
    return {
      results,
      label: 'Strong form',
      description: `Winning more than losing (${wins}/${results.length}). Confidence is high and the results are backing it up.`,
      tone: 'good',
    }
  }

  if (onLossStreak && streak >= 3) {
    return {
      results,
      label: 'In freefall',
      description: `${streak} straight defeats. Time to go back to basics and rebuild the game one piece at a time.`,
      tone: 'cold',
    }
  }

  if (ratio <= 0.2) {
    return {
      results,
      label: 'Wretched form',
      description: `Just ${wins} win in the last ${results.length}. A hard stretch that will take patience and a clear plan to turn around.`,
      tone: 'cold',
    }
  }

  if (ratio < 0.4) {
    return {
      results,
      label: 'Out of sorts',
      description: `Losing more than winning lately (${wins}/${results.length}). The level is there, the results just aren't following yet.`,
      tone: 'cold',
    }
  }

  return {
    results,
    label: 'Up and down',
    description: `Wins and losses in roughly equal measure (${wins}/${results.length}). Consistency is the thing to chase.`,
    tone: 'mixed',
  }
}
