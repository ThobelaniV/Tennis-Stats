import { Navigate, Route, Routes } from 'react-router-dom'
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
import CreateMatchPage from '../Pages/creatematch/CreateMatchPage'
import LiveMatchPage from '../Pages/liveMatch/LiveMatchPage'
import AnalyticsPage from '../Pages/analytics/AnalyticsPage'
import PlayerComparisonPage from '../Pages/compare/PlayerComparisonPage'
import './AppShell.css'

function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <MatchReminders />
      <Sidebar />
      <main className="app-content">
        {children}
      </main>
    </div>
  )
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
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
                <Route path="/players/:playerId" element={<PlayerAnalyticsPage />} />
                <Route path="/matches" element={<MatchesPage />} />
                <Route path="/create-match" element={<CreateMatchPage />} />
                <Route path="/match/new" element={<CreateMatchPage />} />
                <Route path="/live-match" element={<LiveMatchPage />} />
                <Route path="/match/:matchId/live" element={<LiveMatchPage />} />
                {/* "View More" on the Matches list navigates here */}
                <Route path="/matches/:matchId" element={<LiveMatchPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                {/* Clicking a match card navigates here to show that one match's analytics */}
                <Route path="/analytics/:matchId" element={<AnalyticsPage />} />
                <Route path="/compare" element={<PlayerComparisonPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AppShell>
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}
