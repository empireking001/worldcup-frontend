import { useState, useEffect } from 'react'
import { api } from './api.js'
import LandingPage from './pages/LandingPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import Dashboard from './pages/Dashboard.jsx'

export default function App() {
  const [page, setPage] = useState('landing') // 'landing' | 'login' | 'admin'
  const [settings, setSettings] = useState(null)
  const [checkingAuth, setCheckingAuth] = useState(false)

  // Load settings for landing page
  useEffect(() => {
    api.getSettings().then(setSettings).catch(() => {})
  }, [])

  // Check admin token on route
  useEffect(() => {
    const hash = window.location.hash
    if (hash === '#admin') {
      setCheckingAuth(true)
      api.verify()
        .then(() => setPage('admin'))
        .catch(() => setPage('login'))
        .finally(() => setCheckingAuth(false))
    }
  }, [])

  const goAdmin = (e) => { e?.preventDefault(); setPage('login') }
  const onLogin = () => { window.location.hash = '#admin'; setPage('admin') }
  const onLogout = () => { localStorage.removeItem('wcp_token'); window.location.hash = ''; setPage('landing') }

  const refreshSettings = () => api.getSettings().then(setSettings).catch(() => {})

  if (checkingAuth) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--dark)' }}>
      <span style={{ color:'var(--muted)', fontSize:'.9rem' }}>Loading...</span>
    </div>
  )

  if (page === 'login') return <LoginPage onLogin={onLogin} onBack={() => setPage('landing')} />
  if (page === 'admin') return <Dashboard onLogout={onLogout} refreshSettings={refreshSettings} />
  return <LandingPage settings={settings} goAdmin={goAdmin} />
}
