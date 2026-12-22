import { Navigate, Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import LoginPage from './pages/LoginPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import GeneratePage from './pages/GeneratePage.jsx'
import PlanPage from './pages/PlanPage.jsx'
import HistoryPage from './pages/HistoryPage.jsx'
import HistoryPlanPage from './pages/HistoryPlanPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/generate" element={<GeneratePage />} />
          <Route path="/plan" element={<PlanPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/history/:planId" element={<HistoryPlanPage />} />
          <Route path="*" element={<Navigate to="/plan" replace />} />
        </Route>
      </Route>
    </Routes>
  )
}
