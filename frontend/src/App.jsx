import './App.css'
import { useAuth } from './context/AuthContext'
import { BrowserRouter, Navigate, Route, Routes, Outlet } from 'react-router-dom'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import ProjectPage from './pages/ProjectPage'
import TaskPage from './pages/TaskPage'
import TeamPage from './pages/TeamPage'
import SettingPage from './pages/SettingPage'


// Layout wraps all protected routes here, so it only mounts once
const ProtectedLayout = () => {
  const { token } = useAuth();
  return token ? (
    <Layout>
      <Outlet />
    </Layout>
  ) : (
    <Navigate to="/login" />
  );
}


function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={< LoginPage />} />
          <Route path="/register" element={< RegisterPage />} />

          {/* All protected routes are nested inside ProtectedLayout */}
          <Route element={<ProtectedLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/projects" element={<ProjectPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/settings" element={<SettingPage />} />
            <Route path="/projects/:projectId/tasks" element={<TaskPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App