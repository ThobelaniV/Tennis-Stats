import { useEffect, useRef } from 'react'

import {
  deleteMatch,
  getMatches,
  type Match as BackendMatch,
} from '../../services/matchService'

import { getPlayers } from '../../services/playerService'

import {
  deletePoint,
  getMatchPoints,
} from '../../services/pointService'

import { useData } from '../../context/DataContext'

// Minutes-before-start reminder stages, smallest first -- this order matters:
// on a normal continuously-open session they fire one at a time as the clock
// counts down (2h, then 1h, then 30m, 15m, 5m). If the app was closed and
// reopened close to the start time, only the single most relevant (smallest
// applicable) stage fires instead of bursting all five at once.
const THRESHOLD_MINUTES = [5, 15, 30, 60, 120]

const CHECK_INTERVAL_MS = 60_000

function formatThreshold(minutes: number): string {
  if (minutes >= 60) {
    const hours = minutes / 60
    return `${hours} hour${hours === 1 ? '' : 's'}`
  }
  return `${minutes} minutes`
}

// match_date/start_time are the only reliable signal for "this match was
// actually given a real schedule" -- the frontend-adapted Match type
// synthesizes a playedAt for every match (falling back to "now" when no date
// was set at all), which would make a date-less match look instantly
// overdue. Working off the raw backend rows here avoids that trap.
function matchStartMs(match: BackendMatch): number | null {
  if (!match.match_date) return null

  const time = match.start_time ? match.start_time.slice(0, 8) : '00:00:00'
  const ms = new Date(`${match.match_date}T${time}`).getTime()

  return Number.isNaN(ms) ? null : ms
}

function notify(title: string, body: string) {
  if (typeof window === 'undefined' || !('Notification' in window)) return
  if (Notification.permission !== 'granted') return

  try {
    // eslint-disable-next-line no-new
    new Notification(title, { body })
  } catch {
    // A handful of mobile browsers throw on `new Notification` outside a
    // service-worker context -- nothing useful to do but skip it silently.
  }
}

// Reminds the coach before a SCHEDULED match starts (2h / 1h / 30m / 15m /
// 5m out via the browser's Notification API), and if the match's start time
// passes while it's still SCHEDULED -- i.e. never started -- announces it as
// automatically cancelled and deletes the match (and its points) outright
// rather than keeping it around under some "cancelled" label. A match that's
// already LIVE or COMPLETED is skipped entirely, so once scoring starts the
// reminders stop. Mounted once for the whole authenticated session (see
// AppRouter's AppShell) so it keeps working no matter which page is open.
export function MatchReminders() {
  const { removeMatch } = useData()

  const firedRef = useRef(new Map<number, Set<number | 'cancelled'>>())
  const playerNamesRef = useRef(new Map<number, string>())

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'default'
    ) {
      Notification.requestPermission().catch(() => undefined)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const check = async () => {
      let matches: BackendMatch[]

      try {
        const [backendMatches, backendPlayers] = await Promise.all([
          getMatches(),
          getPlayers(),
        ])

        if (cancelled) return

        matches = backendMatches
        backendPlayers.forEach((player) =>
          playerNamesRef.current.set(player.id, `${player.first_name} ${player.last_name}`),
        )
      } catch (err) {
        console.error('Match reminder check failed to load matches:', err)
        return
      }

      const now = Date.now()

      for (const match of matches) {
        if (match.status !== 'SCHEDULED') continue

        const startMs = matchStartMs(match)
        if (startMs === null) continue

        const fired = firedRef.current.get(match.id) ?? new Set<number | 'cancelled'>()
        firedRef.current.set(match.id, fired)

        const playerName = playerNamesRef.current.get(match.player_id) ?? 'Your player'
        const label = `${playerName} vs ${match.opponent_name}`
        const minutesUntil = (startMs - now) / 60000

        if (minutesUntil <= 0) {
          if (fired.has('cancelled')) continue
          fired.add('cancelled')

          notify('Match automatically cancelled', `${label} was never started and has been cancelled.`)

          try {
            const points = await getMatchPoints(match.id).catch(() => [])
            await Promise.all(points.map((point) => deletePoint(point.id).catch(() => undefined)))
            await deleteMatch(match.id)
            removeMatch(String(match.id))
            firedRef.current.delete(match.id)
          } catch (err) {
            console.error('Failed to auto-cancel overdue match:', err)
          }

          continue
        }

        for (const threshold of THRESHOLD_MINUTES) {
          if (minutesUntil <= threshold && !fired.has(threshold)) {
            fired.add(threshold)

            // A stage that's already inside a smaller window is moot for any
            // later, larger threshold -- mark them fired too so a session
            // that only just caught up doesn't also send stale bigger-window
            // reminders right after the relevant one.
            THRESHOLD_MINUTES.forEach((larger) => {
              if (larger > threshold) fired.add(larger)
            })

            notify('Upcoming match', `${label} starts in ${formatThreshold(threshold)}.`)
            break
          }
        }
      }
    }

    check()
    const interval = setInterval(check, CHECK_INTERVAL_MS)

    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [removeMatch])

  return null
}
