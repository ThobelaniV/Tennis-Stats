import { useLocation } from 'react-router-dom'
import HelpButton from '../Components/common/HelpButton'
import './PageHelp.css'

type PageHelpContent = {
  title: string
  steps: string[]
}

export function getPageHelp(pathname: string): PageHelpContent {
  if (/^\/matches\/[^/]+$/.test(pathname)) {
    return {
      title: 'Match details',
      steps: [
        'Review the recorded result, set scores and statistics for this completed match.',
        'Use the section buttons to view the saved point sequence, notes and linked training focus.',
        'Open full analytics for further analysis, or manage notes and training through their dedicated pages.',
      ],
    }
  }
  if (pathname === '/training-focus') {
    return {
      title: 'Training focus',
      steps: [
        'Add a focus item for a player, optionally linking it to one of their matches.',
        'Record a title and training plan, then use Mark complete when the goal is achieved.',
        'Switch to Completed to review or reopen goals. Filter by player or search titles and plans.',
      ],
    }
  }
  if (pathname === '/notes') {
    return {
      title: 'Coach notes',
      steps: [
        'Filter notes by player, match or category. Search note text, player names and opponents.',
        'Use Add Note to select a player and optionally one of their matches. Leave the match empty for a general training note.',
        'Edit a note to update it, or choose Delete and confirm to remove it permanently.',
      ],
    }
  }
  if (pathname === '/opponents') {
    return {
      title: 'Opponent management',
      steps: [
        'Search opponents by name, or use Add Opponent to save a new record.',
        'Select an opponent name to view linked matches and notes. Wins and losses refer to your players; matches without a recorded winner are excluded from those totals.',
        'Edit opponent details or delete their record. Deleting an opponent preserves existing matches but removes their link to that record.',
      ],
    }
  }
  if (pathname === '/dashboard') {
    return {
      title: 'Dashboard navigation',
      steps: [
        'Use the sidebar to move between Dashboard, Players, Matches and Analytics.',
        'Select upcoming, live or recent match cards to open their details or scoring screen.',
        'Use the notification bell for upcoming-match reminders and player facts.',
      ],
    }
  }

  if (pathname === '/players') {
    return {
      title: 'Players navigation',
      steps: [
        'Add a player with the New player button, or select a player to open their profile.',
        'Use the player profile to review analytics, recent games and coaching notes.',
        'Use Edit profile to update player details and their photo.',
      ],
    }
  }

  if (pathname.startsWith('/players/')) {
    return {
      title: 'Player analytics navigation',
      steps: [
        'Review the player profile, form guide and performance metrics from top to bottom.',
        'Use the recent games list to open a specific match.',
        'Edit the profile or save training and coaching notes at the bottom of the page.',
      ],
    }
  }

  if (pathname === '/matches') {
    return {
      title: 'Matches navigation',
      steps: [
        'Use the filters to find upcoming, live or completed matches.',
        'Select a match to continue live scoring or review its analytics.',
        'Use New match to schedule the next match.',
      ],
    }
  }

  if (pathname === '/match/new' || pathname === '/create-match') {
    return {
      title: 'Create match navigation',
      steps: [
        'Choose the player, opponent, match format and match settings.',
        'Complete the required fields, then create the match.',
        'The new match will appear in Matches and can be opened for live scoring.',
      ],
    }
  }

  if (pathname.startsWith('/matches/') || pathname.startsWith('/match/')) {
    return {
      title: 'Live match navigation',
      steps: [
        'Use the point buttons to record the serve outcome and rally result.',
        'Use Quick notes to save one of the preset coaching feedback options.',
        'Use Undo to remove the last recorded point, or End match when the result is ready.',
      ],
    }
  }

  if (pathname === '/compare') {
    return {
      title: 'Player comparison navigation',
      steps: [
        'Pick two players from the roster to compare -- the second list hides whoever is already selected in the first.',
        'Head-to-head only counts matches recorded directly between these two players.',
        'Scroll down for a side-by-side stat breakdown, performance shape, recent trends and recent games.',
      ],
    }
  }

  if (pathname.startsWith('/analytics')) {
    return {
      title: 'Analytics navigation',
      steps: [
        'Choose a player and select All matches or a recent period to change the analysis scope.',
        'Use the match selector to focus on one match when needed.',
        'Read the stat cards, charts and coaching insights from top to bottom.',
      ],
    }
  }

  return {
    title: 'Page navigation',
    steps: [
      'Use the sidebar to move between the main areas of MatchPoint.',
      'Select cards, players or matches to open more detail.',
      'Use the help button again to hide these instructions.',
    ],
  }
}

// Renders the page-specific help button. Not mounted globally -- each page
// places this itself inline in its own header (same corner, same row as the
// title), so the button sits in the same structural spot on every page
// instead of floating fixed over the viewport. The dashboard has its own
// bespoke version built directly into DashboardPage.tsx and doesn't use this.
export default function PageHelp() {
  const { pathname } = useLocation()
  const content = getPageHelp(pathname)

  return (
    <div className="page-help">
      <HelpButton title={content.title}>
        {content.steps.map((step) => (
          <p key={step}>{step}</p>
        ))}
      </HelpButton>
    </div>
  )
}
