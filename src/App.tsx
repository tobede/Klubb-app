import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AuthProvider, useAuth } from './lib/auth'
import { ThemeProvider } from './lib/theme'
import { ActivityForm } from './pages/ActivityForm'
import { ActivityPage } from './pages/ActivityPage'
import { Calendar } from './pages/Calendar'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { Members } from './pages/Members'
import { News } from './pages/News'
import { NewsCompose } from './pages/NewsCompose'
import { Profile } from './pages/Profile'
import { SetPassword } from './pages/SetPassword'

function Gate() {
  const { session, loading, recovering, doneRecovering } = useAuth()
  if (loading) return <div className="app"><p className="muted" style={{ paddingTop: 80, textAlign: 'center' }}>Laddar…</p></div>
  if (!session) return <Login />
  if (recovering) return <SetPassword onDone={doneRecovering} />
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="kalender" element={<Calendar />} />
        <Route path="pass/nytt" element={<ActivityForm />} />
        <Route path="pass/:id" element={<ActivityPage />} />
        <Route path="pass/:id/redigera" element={<ActivityForm />} />
        <Route path="nyheter" element={<News />} />
        <Route path="nyheter/ny" element={<NewsCompose />} />
        <Route path="medlemmar" element={<Members />} />
        <Route path="profil" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Gate />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
