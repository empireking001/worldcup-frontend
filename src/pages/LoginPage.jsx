import { useState } from 'react'
import { api } from '../api.js'

export default function LoginPage({ onLogin, onBack }) {
  const [pwd, setPwd] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  async function doLogin() {
    if (!pwd) { setErr('Enter your password.'); return }
    setErr(''); setLoading(true)
    try {
      const { token } = await api.login(pwd)
      localStorage.setItem('wcp_token', token)
      onLogin()
    } catch {
      setErr('Wrong password. Try again.')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'var(--d2)',padding:'20px' }}>
      <div style={{ background:'var(--d3)',border:'1px solid var(--border)',borderRadius:'14px',padding:'40px 32px',width:'100%',maxWidth:'360px',textAlign:'center' }}>
        <div style={{ fontFamily:"'Bebas Neue',sans-serif",fontSize:'2rem',color:'var(--gold)',marginBottom:'4px' }}>⚽ ADMIN</div>
        <p style={{ fontSize:'.8rem',color:'var(--muted)',marginBottom:'28px' }}>WorldCup Predictions Dashboard</p>

        {err && <p style={{ fontSize:'.8rem',color:'var(--red)',marginBottom:'12px' }}>{err}</p>}

        <div style={{ textAlign:'left',marginBottom:'14px' }}>
          <label style={{ display:'block',fontSize:'.72rem',fontWeight:700,letterSpacing:'1.5px',textTransform:'uppercase',color:'var(--muted)',marginBottom:'5px' }}>Password</label>
          <input
            type="password" value={pwd} placeholder="Enter admin password"
            onChange={e => setPwd(e.target.value)}
            onKeyDown={e => e.key==='Enter' && doLogin()}
            style={{ width:'100%',background:'rgba(255,255,255,.04)',border:'1px solid var(--border)',borderRadius:'7px',padding:'11px 14px',color:'var(--text)',fontFamily:"'DM Sans',sans-serif",fontSize:'.93rem',outline:'none' }}
          />
        </div>

        <button onClick={doLogin} disabled={loading}
          style={{ width:'100%',background:'var(--gold)',color:'var(--dark)',border:'none',borderRadius:'7px',padding:'13px',fontFamily:"'Bebas Neue',sans-serif",fontSize:'1.2rem',letterSpacing:'2px',cursor:'pointer',marginBottom:'14px' }}>
          {loading ? 'LOGGING IN...' : 'LOGIN →'}
        </button>

        <p style={{ fontSize:'.72rem',color:'var(--muted)' }}>
          Default: <code style={{ color:'var(--gold)' }}>admin123</code> — change in Settings
        </p>
        <button onClick={onBack} style={{ marginTop:'16px',background:'none',border:'none',color:'var(--muted)',fontSize:'.8rem',cursor:'pointer',textDecoration:'underline' }}>
          ← Back to site
        </button>
      </div>
    </div>
  )
}
