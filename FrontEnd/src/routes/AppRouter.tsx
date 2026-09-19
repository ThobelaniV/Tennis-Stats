import { useEffect } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Sidebar } from '../Components/dashboard/Sidebar'
import { MatchReminders } from '../Components/notifications/MatchReminders'
import { ProtectedRoute } from './ProtectedRoute'
import { useAuth } from '../context/AuthContext'
import LoginPage from '../Pages/login/LoginPage'
import SignupPage from '../Pages/signup/SignupPage'
import { DashboardPage } from '../Pages/dashboard/DashboardPage'
import { PlayerSetupPage } from '../Pages/players/PlayerSetupPage'
import { PlayerAnalyticsPage } from '../Pages/players/PlayerAnalyticsPage'
import MatchesPage from '../Pages/matches/MatchPage'
import MatchDetailsPage from '../Pages/matches/MatchDetailsPage'
import CreateMatchPage from '../Pages/creatematch/CreateMatchPage'
import LiveMatchPage from '../Pages/liveMatch/LiveMatchPage'
import LiveMatchEntryPage from '../Pages/liveMatch/LiveMatchEntryPage'
import AnalyticsPage from '../Pages/analytics/AnalyticsPage'
import PlayerComparisonPage from '../Pages/compare/PlayerComparisonPage'
import OpponentsPage from '../Pages/opponents/OpponentsPage'
import CoachNotesPage from '../Pages/notes/CoachNotesPage'
import TrainingFocusPage from '../Pages/training/TrainingFocusPage'
import './AppShell.css'

// React Router doesn't reset scroll position on navigation the way a full
// page load would, so following a link while scrolled down a long page
// (e.g. a match row on the Compare page) landed wherever the new page
// happened to be scrolled to instead of the top.
function ScrollToTop() {
  const { pathname, hash, key } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
    if (!hash) return
    const reveal = () => {
      const target = document.getElementById(hash.slice(1))
      if (!target) return false
      target.scrollIntoView({ block: 'center' })
      target.focus({ preventScroll: true })
      return true
    }
    if (reveal()) return
    const observer = new MutationObserver(() => {
      if (reveal()) observer.disconnect()
    })
    observer.observe(document.body, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [pathname, hash, key])

  return null
}

function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <ScrollToTop />
      <MatchReminders />
      <Sidebar />
      <main className="app-content">
        {children}
      </main>
    </div>
  )
}

export function AppRouter() {
  const { user, loading } = useAuth()
  return (
    <Routes>
      <Route path="/" element={loading ? <p>Loading MatchPoint...</p> : <Navigate to={user ? '/dashboard' : '/login'} replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppShell>
              <Routes>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/players" element={<PlayerSetupPage />} />
                <Route path="/players/compare" element={<Navigate to="/compare" replace />} />
                <Route path="/players/:playerId" element={<PlayerAnalyticsPage />} />
                <Route path="/matches" element={<MatchesPage />} />
                <Route path="/create-match" element={<CreateMatchPage />} />
                <Route path="/match/new" element={<CreateMatchPage />} />
                <Route path="/live-match" element={<LiveMatchEntryPage />} />
                <Route path="/match/:matchId/live" element={<LiveMatchPage />} />
                {/* "View More" on the Matches list navigates here */}
                <Route path="/matches/:matchId" element={<MatchDetailsPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                {/* Clicking a match card navigates here to show that one match's analytics */}
                <Route path="/analytics/:matchId" element={<AnalyticsPage />} />
                <Route path="/compare" element={<PlayerComparisonPage />} />
                <Route path="/opponents" element={<OpponentsPage />} />
                <Route path="/notes" element={<CoachNotesPage />} />
                <Route path="/training-focus" element={<TrainingFocusPage />} />
                <Route path="*" element={
                  <section className="route-not-found">
                    <h1>404 — Page not found</h1>
                    <p>This address does not match a MatchPoint page.</p>
                    <Link to="/dashboard">Return to Dashboard</Link>
                  </section>
                } />
              </Routes>
            </AppShell>
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}
