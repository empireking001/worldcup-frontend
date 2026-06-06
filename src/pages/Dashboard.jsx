import { useState, useEffect, useCallback } from 'react'
import { api } from '../api.js'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'

// ─── tiny UI helpers ───────────────────────────────────────────────
const C = {
  card: { background:'var(--d3)',border:'1px solid var(--border)',borderRadius:'10px',padding:'20px' },
  label: { display:'block',fontSize:'.7rem',fontWeight:700,letterSpacing:'1.5px',textTransform:'uppercase',color:'var(--muted)',marginBottom:'5px' },
  input: { width:'100%',background:'rgba(255,255,255,.05)',border:'1px solid var(--border)',borderRadius:'7px',padding:'10px 13px',color:'var(--text)',fontFamily:"'DM Sans',sans-serif",fontSize:'.88rem',outline:'none' },
  textarea: { width:'100%',background:'rgba(255,255,255,.05)',border:'1px solid var(--border)',borderRadius:'7px',padding:'10px 13px',color:'var(--text)',fontFamily:"'DM Sans',sans-serif",fontSize:'.88rem',outline:'none',resize:'vertical' },
  select: { width:'100%',background:'rgba(255,255,255,.05)',border:'1px solid var(--border)',borderRadius:'7px',padding:'10px 13px',color:'var(--text)',fontFamily:"'DM Sans',sans-serif",fontSize:'.88rem',outline:'none',WebkitAppearance:'none' },
  btn: { background:'var(--gold)',color:'var(--dark)',border:'none',borderRadius:'6px',padding:'9px 18px',fontFamily:"'DM Sans',sans-serif",fontSize:'.84rem',fontWeight:700,cursor:'pointer' },
  btnRed: { background:'rgba(200,16,46,.15)',color:'var(--red)',border:'1px solid rgba(200,16,46,.3)',borderRadius:'6px',padding:'9px 18px',fontFamily:"'DM Sans',sans-serif",fontSize:'.84rem',fontWeight:600,cursor:'pointer' },
  btnGreen: { background:'rgba(0,196,140,.15)',color:'var(--green)',border:'1px solid rgba(0,196,140,.3)',borderRadius:'6px',padding:'9px 18px',fontFamily:"'DM Sans',sans-serif",fontSize:'.84rem',fontWeight:600,cursor:'pointer' },
  btnGhost: { background:'transparent',color:'var(--muted)',border:'1px solid var(--border)',borderRadius:'6px',padding:'9px 18px',fontFamily:"'DM Sans',sans-serif",fontSize:'.84rem',cursor:'pointer' },
}

function Pill({ color, children }) {
  const cols = { green:['rgba(0,196,140,.12)','var(--green)'], gold:['rgba(245,197,24,.12)','var(--gold)'], red:['rgba(200,16,46,.12)','var(--red)'], blue:['rgba(88,166,255,.12)','#58A6FF'], gray:['rgba(255,255,255,.07)','var(--muted)'] }
  const [bg,fg] = cols[color] || cols.gray
  return <span style={{ display:'inline-block',padding:'2px 9px',borderRadius:'20px',fontSize:'.7rem',fontWeight:700,background:bg,color:fg }}>{children}</span>
}

function StatCard({ label, value, sub, color }) {
  const cols = { gold:'var(--gold)', green:'var(--green)', red:'var(--red)', blue:'#58A6FF', white:'var(--text)' }
  return (
    <div style={C.card}>
      <div style={{ fontSize:'.7rem',fontWeight:700,letterSpacing:'1.5px',textTransform:'uppercase',color:'var(--muted)',marginBottom:'8px' }}>{label}</div>
      <div style={{ fontFamily:"'Bebas Neue',sans-serif",fontSize:'2.2rem',lineHeight:1,color:cols[color]||'var(--text)',marginBottom:'4px' }}>{value}</div>
      {sub && <div style={{ fontSize:'.75rem',color:'var(--muted)' }}>{sub}</div>}
    </div>
  )
}

function Field({ label, children, style }) {
  return <div style={{ marginBottom:'14px',...style }}><label style={C.label}>{label}</label>{children}</div>
}

function Toggle({ checked, onChange }) {
  return (
    <label style={{ position:'relative',width:'40px',height:'22px',display:'inline-block',flexShrink:0 }}>
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} style={{ opacity:0,width:0,height:0 }} />
      <span style={{ position:'absolute',inset:0,background:checked?'var(--green)':'var(--d4)',border:`1px solid ${checked?'var(--green)':'var(--border)'}`,borderRadius:'22px',cursor:'pointer',transition:'background .2s' }}>
        <span style={{ position:'absolute',width:'16px',height:'16px',borderRadius:'50%',background:'#fff',top:'50%',left:'2px',transform:`translate(${checked?'18px':'0'},-50%)`,transition:'transform .2s' }} />
      </span>
    </label>
  )
}

// ─── Sidebar nav items ─────────────────────────────────────────────
const NAV = [
  { id:'overview',  icon:'📊', label:'Overview' },
  { id:'subscribers', icon:'👥', label:'Subscribers' },
  { id:'traffic',   icon:'📈', label:'Traffic' },
  { id:'email',     icon:'✉️',  label:'Send Email' },
  { id:'builder',   icon:'🎨', label:'Page Builder' },
  { id:'links',     icon:'🔗', label:'Links & Offers' },
  { id:'settings',  icon:'⚙️', label:'Settings' },
]

// ─── OVERVIEW TAB ──────────────────────────────────────────────────
function OverviewTab() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getOverview().then(setData).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) return <p style={{ color:'var(--muted)' }}>Loading analytics...</p>
  if (!data) return <p style={{ color:'var(--red)' }}>Could not load data. Check your backend connection.</p>

  const chartData = (data.last7dates || []).map(date => {
    const sub = data.dailySignups?.find(d => d._id === date)
    const view = data.viewDocs?.find(d => d.date === date)
    return { date: date.slice(5), signups: sub?.count || 0, views: view?.count || 0 }
  })

  return (
    <div>
      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(155px,1fr))',gap:'14px',marginBottom:'24px' }}>
        <StatCard label="Total Visitors" value={(data.totalViews||0).toLocaleString()} sub="All time" color="blue" />
        <StatCard label="Total Subscribers" value={data.totalSubs} sub="All time" color="gold" />
        <StatCard label="New Today" value={data.todaySubs} sub="Today's signups" color="green" />
        <StatCard label="CPA Clicks" value={data.cpaClicks} sub={`${data.conversionRate}% conv. rate`} color="red" />
        <StatCard label="Est. Revenue" value={`$${data.revenue}`} sub="@avg rate" color="green" />
        <StatCard label="Today Visits" value={data.todayViews} sub="Today" color="blue" />
      </div>

      {/* Chart */}
      <div style={{ ...C.card, marginBottom:'24px' }}>
        <h3 style={{ fontSize:'.88rem',fontWeight:700,marginBottom:'18px' }}>Last 7 Days — Signups vs Pageviews</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={chartData}>
            <XAxis dataKey="date" stroke="var(--muted)" tick={{ fontSize:11 }} />
            <YAxis stroke="var(--muted)" tick={{ fontSize:11 }} />
            <Tooltip contentStyle={{ background:'var(--d4)',border:'1px solid var(--border)',borderRadius:'8px',fontSize:'.8rem' }} />
            <Line type="monotone" dataKey="signups" stroke="var(--gold)" strokeWidth={2} dot={false} name="Signups" />
            <Line type="monotone" dataKey="views" stroke="#58A6FF" strokeWidth={2} dot={false} name="Views" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Recent signups */}
      <div style={{ ...C.card }}>
        <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'14px' }}>
          <h3 style={{ fontSize:'.88rem',fontWeight:700 }}>Recent Signups</h3>
          <span style={{ fontSize:'.75rem',color:'var(--muted)' }}>Latest 10</span>
        </div>
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%',borderCollapse:'collapse' }}>
            <thead><tr>{['Name','Email','WhatsApp','Team','Source','Date'].map(h => <th key={h} style={{ padding:'8px 12px',fontSize:'.68rem',fontWeight:700,letterSpacing:'1.5px',textTransform:'uppercase',color:'var(--muted)',textAlign:'left',background:'var(--d2)' }}>{h}</th>)}</tr></thead>
            <tbody>
              {data.recentSubs?.length ? data.recentSubs.map(sub => (
                <tr key={sub._id}>
                  <td style={{ padding:'10px 12px',fontSize:'.83rem',borderTop:'1px solid var(--border)' }}>{sub.name}</td>
                  <td style={{ padding:'10px 12px',fontSize:'.78rem',borderTop:'1px solid var(--border)',fontFamily:"'DM Mono',monospace" }}>{sub.email}</td>
                  <td style={{ padding:'10px 12px',fontSize:'.83rem',borderTop:'1px solid var(--border)' }}>{sub.whatsapp||'—'}</td>
                  <td style={{ padding:'10px 12px',fontSize:'.83rem',borderTop:'1px solid var(--border)' }}>{sub.team||'—'}</td>
                  <td style={{ padding:'10px 12px',borderTop:'1px solid var(--border)' }}><Pill color="blue">{sub.source||'Direct'}</Pill></td>
                  <td style={{ padding:'10px 12px',fontSize:'.78rem',color:'var(--muted)',borderTop:'1px solid var(--border)' }}>{new Date(sub.createdAt).toLocaleDateString('en-GB')}</td>
                </tr>
              )) : <tr><td colSpan={6} style={{ padding:'24px',textAlign:'center',color:'var(--muted)',fontSize:'.85rem' }}>No subscribers yet — deploy your landing page and start sharing!</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ─── SUBSCRIBERS TAB ───────────────────────────────────────────────
function SubscribersTab() {
  const [subs, setSubs] = useState([])
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await api.getSubscribers({ search, page, limit: 50 })
      setSubs(r.subscribers); setTotal(r.total)
    } catch(e) { showToast('❌ ' + e.message) }
    finally { setLoading(false) }
  }, [search, page])

  useEffect(() => { load() }, [load])

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(''), 3000) }

  async function del(id) {
    if (!confirm('Delete this subscriber?')) return
    try { await api.deleteSubscriber(id); showToast('✅ Deleted'); load() } catch(e) { showToast('❌ ' + e.message) }
  }

  async function clearAll() {
    if (!confirm('Delete ALL subscribers? This cannot be undone.')) return
    if (!confirm('Are you 100% sure?')) return
    try { await api.clearSubscribers(); showToast('✅ All subscribers cleared'); load() } catch(e) { showToast('❌ ' + e.message) }
  }

  return (
    <div>
      {toast && <div style={{ position:'fixed',top:20,right:20,background:'var(--d3)',border:'1px solid var(--border)',borderRadius:'8px',padding:'12px 18px',fontSize:'.85rem',zIndex:999 }}>{toast}</div>}
      <div style={{ ...C.card }}>
        <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:'12px',marginBottom:'16px' }}>
          <div style={{ display:'flex',alignItems:'center',gap:'12px',flexWrap:'wrap' }}>
            <h3 style={{ fontSize:'.88rem',fontWeight:700 }}>All Subscribers</h3>
            <Pill color="gold">{total} total</Pill>
          </div>
          <div style={{ display:'flex',gap:'8px',flexWrap:'wrap' }}>
            <input style={{ ...C.input,width:'200px' }} placeholder="Search name or email..." value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }} />
            <button style={C.btnGhost} onClick={() => api.exportCsv()}>⬇️ Export CSV</button>
            <button style={C.btnRed} onClick={clearAll}>🗑 Clear All</button>
          </div>
        </div>
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%',borderCollapse:'collapse' }}>
            <thead><tr>{['Name','Email','WhatsApp','Telegram','Team','Source','CPA','Date',''].map(h => <th key={h} style={{ padding:'8px 12px',fontSize:'.68rem',fontWeight:700,letterSpacing:'1.5px',textTransform:'uppercase',color:'var(--muted)',textAlign:'left',background:'var(--d2)' }}>{h}</th>)}</tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} style={{ padding:'24px',textAlign:'center',color:'var(--muted)' }}>Loading...</td></tr>
              ) : subs.length ? subs.map(sub => (
                <tr key={sub._id} style={{ ':hover':{ background:'rgba(255,255,255,.02)' } }}>
                  <td style={{ padding:'10px 12px',fontSize:'.83rem',borderTop:'1px solid var(--border)' }}>{sub.name}</td>
                  <td style={{ padding:'10px 12px',fontSize:'.78rem',borderTop:'1px solid var(--border)',fontFamily:"'DM Mono',monospace" }}>{sub.email}</td>
                  <td style={{ padding:'10px 12px',fontSize:'.83rem',borderTop:'1px solid var(--border)',color:'var(--muted)' }}>{sub.whatsapp||'—'}</td>
                  <td style={{ padding:'10px 12px',borderTop:'1px solid var(--border)' }}><Pill color={sub.telegram?'green':'gray'}>{sub.telegram?'Yes':'No'}</Pill></td>
                  <td style={{ padding:'10px 12px',fontSize:'.83rem',borderTop:'1px solid var(--border)' }}>{sub.team||'—'}</td>
                  <td style={{ padding:'10px 12px',borderTop:'1px solid var(--border)' }}><Pill color="blue">{sub.source||'Direct'}</Pill></td>
                  <td style={{ padding:'10px 12px',borderTop:'1px solid var(--border)' }}><Pill color={sub.cpaClick?'gold':'gray'}>{sub.cpaClick?'Yes':'No'}</Pill></td>
                  <td style={{ padding:'10px 12px',fontSize:'.78rem',color:'var(--muted)',borderTop:'1px solid var(--border)' }}>{new Date(sub.createdAt).toLocaleDateString('en-GB')}</td>
                  <td style={{ padding:'10px 12px',borderTop:'1px solid var(--border)' }}>
                    <button onClick={() => del(sub._id)} style={{ background:'rgba(200,16,46,.15)',border:'none',color:'var(--red)',borderRadius:'4px',padding:'3px 8px',cursor:'pointer',fontSize:'.75rem' }}>✕</button>
                  </td>
                </tr>
              )) : <tr><td colSpan={9} style={{ padding:'24px',textAlign:'center',color:'var(--muted)',fontSize:'.85rem' }}>No subscribers found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ─── TRAFFIC TAB ───────────────────────────────────────────────────
function TrafficTab() {
  const [data, setData] = useState(null)

  useEffect(() => { api.getTraffic().then(setData).catch(console.error) }, [])

  const COLORS = ['var(--gold)','var(--green)','#58A6FF','var(--red)','#9B59B6','#E67E22']

  function Bar({ label, count, total, color }) {
    const pct = total ? Math.round((count/total)*100) : 0
    return (
      <div style={{ marginBottom:'14px' }}>
        <div style={{ display:'flex',justifyContent:'space-between',fontSize:'.83rem',marginBottom:'5px' }}>
          <span>{label}</span><span style={{ color:'var(--muted)' }}>{count} ({pct}%)</span>
        </div>
        <div style={{ height:'6px',background:'var(--d4)',borderRadius:'3px',overflow:'hidden' }}>
          <div style={{ height:'100%',borderRadius:'3px',background:color,width:`${pct}%`,transition:'width .8s ease' }} />
        </div>
      </div>
    )
  }

  const srcTotal = data?.sourceBreakdown?.reduce((a,b) => a+b.count, 0) || 1
  const ctrTotal = data?.countryBreakdown?.reduce((a,b) => a+b.count, 0) || 1
  const teamTotal = data?.teamBreakdown?.reduce((a,b) => a+b.count, 0) || 1

  return (
    <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:'16px' }}>
      <div style={C.card}>
        <h3 style={{ fontSize:'.88rem',fontWeight:700,marginBottom:'18px' }}>Traffic by Source</h3>
        {data?.sourceBreakdown?.length ? data.sourceBreakdown.map((s,i) => (
          <Bar key={s._id} label={s._id||'Direct'} count={s.count} total={srcTotal} color={COLORS[i%6]} />
        )) : <p style={{ color:'var(--muted)',fontSize:'.85rem' }}>No data yet</p>}
      </div>
      <div style={C.card}>
        <h3 style={{ fontSize:'.88rem',fontWeight:700,marginBottom:'18px' }}>Top Countries</h3>
        {data?.countryBreakdown?.length ? data.countryBreakdown.map((c,i) => (
          <Bar key={c._id} label={c._id||'Unknown'} count={c.count} total={ctrTotal} color={COLORS[i%6]} />
        )) : <p style={{ color:'var(--muted)',fontSize:'.85rem' }}>No data yet</p>}
      </div>
      <div style={C.card}>
        <h3 style={{ fontSize:'.88rem',fontWeight:700,marginBottom:'18px' }}>Fans by Team</h3>
        {data?.teamBreakdown?.filter(t=>t._id)?.length ? data.teamBreakdown.filter(t=>t._id).map((t,i) => (
          <Bar key={t._id} label={t._id} count={t.count} total={teamTotal} color={COLORS[i%6]} />
        )) : <p style={{ color:'var(--muted)',fontSize:'.85rem' }}>No data yet</p>}
      </div>
    </div>
  )
}

// ─── EMAIL TAB ─────────────────────────────────────────────────────
function EmailTab() {
  const [form, setForm] = useState({ subject:'', body:'', link:'', testTo:'', segment:'all' })
  const [preview, setPreview] = useState(false)
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  async function sendTest() {
    if (!form.testTo || !form.subject || !form.body) { setStatus('❌ Fill subject, body and test email.'); return }
    setSending(true); setStatus('')
    try {
      const r = await api.sendTest({ to: form.testTo, subject: form.subject, body: form.body, link: form.link })
      setStatus('✅ ' + r.message)
    } catch(e) { setStatus('❌ ' + e.message) }
    finally { setSending(false) }
  }

  async function broadcast() {
    if (!form.subject || !form.body) { setStatus('❌ Fill subject and body.'); return }
    if (!confirm('Send this email to ALL subscribers?')) return
    setSending(true); setStatus('')
    try {
      const r = await api.broadcast({ subject: form.subject, body: form.body, link: form.link, segment: form.segment })
      setStatus(`✅ Sent to ${r.sent} subscribers. Failed: ${r.failed}`)
    } catch(e) { setStatus('❌ ' + e.message) }
    finally { setSending(false) }
  }

  return (
    <div style={{ maxWidth:'700px' }}>
      <div style={{ ...C.card, marginBottom:'16px' }}>
        <h3 style={{ fontSize:'.88rem',fontWeight:700,marginBottom:'16px' }}>📨 Compose Prediction Email</h3>

        <Field label="Subject Line">
          <input style={C.input} placeholder="e.g. ⚽ Today's World Cup Predictions — June 11" value={form.subject} onChange={e => set('subject', e.target.value)} />
        </Field>

        <Field label="Prediction Content — paste Mr Bankz codes here">
          <textarea style={{ ...C.textarea, minHeight:'160px' }} value={form.body} onChange={e => set('body', e.target.value)}
            placeholder={`Today's Picks 🎯\n\nBrazil vs Mexico — Brazil to Win (Odds: 1.65)\nGermany vs Japan — Draw or Germany Win\nArgentina vs Morocco — Argentina -1 AH\n\nStake link below 👇\nBet responsibly. 18+ only.`} />
        </Field>

        <Field label="Your Stake / CPA Link (will show as a button in the email)">
          <input style={C.input} placeholder="https://stake.com/?c=YOURCODE" value={form.link} onChange={e => set('link', e.target.value)} />
        </Field>

        <Field label="Send to Segment">
          <select style={C.select} value={form.segment} onChange={e => set('segment', e.target.value)}>
            <option value="all">All Subscribers</option>
            <option value="telegram">Telegram Joiners Only</option>
            <option value="whatsapp">Has WhatsApp Only</option>
            <option value="nocpa">Haven't Clicked CPA Yet</option>
          </select>
        </Field>

        <div style={{ display:'flex',gap:'8px',flexWrap:'wrap',marginBottom:'12px' }}>
          <button style={C.btn} onClick={() => setPreview(p => !p)}>{preview ? 'Hide Preview' : '👁 Preview Email'}</button>
          <div style={{ display:'flex',gap:'8px',alignItems:'center',flex:1 }}>
            <input style={{ ...C.input }} placeholder="test@email.com" value={form.testTo} onChange={e => set('testTo', e.target.value)} />
            <button style={C.btnGhost} disabled={sending} onClick={sendTest}>{sending ? '...' : 'Send Test'}</button>
          </div>
        </div>

        <button style={{ ...C.btn, background:'var(--green)',color:'#fff',width:'100%',padding:'12px',fontSize:'.95rem' }}
          disabled={sending} onClick={broadcast}>
          {sending ? 'Sending...' : '✉️ BROADCAST TO ALL SUBSCRIBERS'}
        </button>

        {status && <p style={{ marginTop:'10px',fontSize:'.82rem',color: status.startsWith('✅') ? 'var(--green)' : 'var(--red)' }}>{status}</p>}

        <p style={{ fontSize:'.72rem',color:'var(--muted)',marginTop:'10px',lineHeight:1.7 }}>
          ⚠️ Requires SMTP configured in backend .env (SMTP_USER + SMTP_PASS). Gmail works — use an App Password.
        </p>
      </div>

      {preview && (
        <div style={C.card}>
          <h3 style={{ fontSize:'.88rem',fontWeight:700,marginBottom:'12px' }}>Email Preview</h3>
          <div style={{ background:'var(--d2)',borderRadius:'8px',padding:'18px',fontFamily:"'DM Mono',monospace",fontSize:'.82rem',lineHeight:1.8,color:'rgba(232,236,240,.8)',whiteSpace:'pre-wrap' }}>
{`SUBJECT: ${form.subject || '(empty)'}

${form.body || '(empty)'}

${form.link ? '🔗 ' + form.link : ''}`}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── PAGE BUILDER TAB ──────────────────────────────────────────────
function PageBuilderTab({ settings, onSave }) {
  const [local, setLocal] = useState(settings || {})
  const [saved, setSaved] = useState(false)

  useEffect(() => { if (settings) setLocal(settings) }, [settings])

  const set = (k, v) => setLocal(p => ({ ...p, [k]: v }))

  async function save() {
    try { await onSave(local); setSaved(true); setTimeout(() => setSaved(false), 2500) }
    catch(e) { alert('Save failed: ' + e.message) }
  }

  function updateOffer(i, field, value) {
    const offers = [...(local.offers || [])]
    offers[i] = { ...offers[i], [field]: value }
    set('offers', offers)
  }

  function addOffer() {
    set('offers', [...(local.offers || []), { icon:'🎯', name:'New Offer', desc:'Description here', payout:'FREE', payoutSub:'to join', hot:false }])
  }

  function removeOffer(i) {
    set('offers', (local.offers || []).filter((_, idx) => idx !== i))
  }

  return (
    <div>
      <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'20px',flexWrap:'wrap',gap:'12px' }}>
        <div>
          <h2 style={{ fontFamily:"'Bebas Neue',sans-serif",fontSize:'1.6rem',letterSpacing:'1px' }}>🎨 PAGE BUILDER</h2>
          <p style={{ fontSize:'.8rem',color:'var(--muted)' }}>Edit your landing page live. Changes save to your backend.</p>
        </div>
        <button style={{ ...C.btn, padding:'11px 24px', fontSize:'.9rem' }} onClick={save}>
          {saved ? '✅ Saved!' : '💾 Save & Publish'}
        </button>
      </div>

      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))',gap:'16px' }}>

        {/* Hero Text */}
        <div style={C.card}>
          <h3 style={{ fontSize:'.85rem',fontWeight:700,marginBottom:'14px',color:'var(--gold)' }}>🦸 Hero Section</h3>
          <Field label="Top Bar Text">
            <input style={C.input} value={local.topBarText||''} onChange={e => set('topBarText', e.target.value)} />
          </Field>
          <Field label="Badge Text (below flags)">
            <input style={C.input} value={local.badgeText||''} onChange={e => set('badgeText', e.target.value)} />
          </Field>
          <Field label="Main Headline">
            <textarea style={{ ...C.textarea, minHeight:'70px' }} value={local.headline||''} onChange={e => set('headline', e.target.value)} />
          </Field>
          <Field label="Subheadline">
            <textarea style={{ ...C.textarea, minHeight:'80px' }} value={local.subheadline||''} onChange={e => set('subheadline', e.target.value)} />
          </Field>
          <Field label="CTA Button Text">
            <input style={C.input} value={local.ctaText||''} onChange={e => set('ctaText', e.target.value)} />
          </Field>
        </div>

        {/* Toggles */}
        <div style={C.card}>
          <h3 style={{ fontSize:'.85rem',fontWeight:700,marginBottom:'14px',color:'var(--gold)' }}>🔀 Show / Hide Sections</h3>
          {[
            ['showWhatsapp','WhatsApp number field'],
            ['showTelegram','Telegram join button'],
            ['showCountdown','Kickoff countdown timer'],
            ['showSocialProof','Social proof (avatars + count)'],
          ].map(([k, label]) => (
            <div key={k} style={{ display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid var(--border)' }}>
              <div>
                <div style={{ fontSize:'.85rem',fontWeight:500 }}>{label}</div>
              </div>
              <Toggle checked={local[k] !== false} onChange={v => set(k, v)} />
            </div>
          ))}
        </div>

        {/* Offers */}
        <div style={{ ...C.card, gridColumn:'1 / -1' }}>
          <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'14px' }}>
            <h3 style={{ fontSize:'.85rem',fontWeight:700,color:'var(--gold)' }}>🎁 Offer Cards</h3>
            <button style={C.btnGhost} onClick={addOffer}>+ Add Offer</button>
          </div>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:'14px' }}>
            {(local.offers || []).map((o, i) => (
              <div key={i} style={{ background:'var(--d2)',border:'1px solid var(--border)',borderRadius:'8px',padding:'16px' }}>
                <div style={{ display:'flex',justifyContent:'space-between',marginBottom:'10px' }}>
                  <span style={{ fontSize:'.8rem',fontWeight:700,color:'var(--muted)' }}>Offer {i+1}</span>
                  <button onClick={() => removeOffer(i)} style={{ background:'none',border:'none',color:'var(--red)',cursor:'pointer',fontSize:'.8rem' }}>Remove</button>
                </div>
                {[['icon','Icon (emoji)'],['name','Name'],['desc','Description'],['payout','Payout text'],['payoutSub','Payout subtext']].map(([f,l]) => (
                  <Field key={f} label={l} style={{ marginBottom:'8px' }}>
                    {f === 'desc' ? <textarea style={{ ...C.textarea,minHeight:'60px' }} value={o[f]||''} onChange={e => updateOffer(i,f,e.target.value)} />
                      : <input style={C.input} value={o[f]||''} onChange={e => updateOffer(i,f,e.target.value)} />}
                  </Field>
                ))}
                <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:'8px' }}>
                  <span style={{ fontSize:'.82rem' }}>Show HOT badge</span>
                  <Toggle checked={!!o.hot} onChange={v => updateOffer(i,'hot',v)} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div style={C.card}>
          <h3 style={{ fontSize:'.85rem',fontWeight:700,marginBottom:'14px',color:'var(--gold)' }}>📝 Footer</h3>
          <Field label="Footer Text">
            <textarea style={{ ...C.textarea,minHeight:'80px' }} value={local.footerText||''} onChange={e => set('footerText', e.target.value)} />
          </Field>
          <Field label="Privacy Policy URL (optional)">
            <input style={C.input} placeholder="https://..." value={local.privacyUrl||''} onChange={e => set('privacyUrl', e.target.value)} />
          </Field>
          <Field label="Terms URL (optional)">
            <input style={C.input} placeholder="https://..." value={local.termsUrl||''} onChange={e => set('termsUrl', e.target.value)} />
          </Field>
        </div>

      </div>
    </div>
  )
}

// ─── LINKS & OFFERS TAB ────────────────────────────────────────────
function LinksTab({ settings, onSave }) {
  const [local, setLocal] = useState(settings || {})
  const [saved, setSaved] = useState(false)

  useEffect(() => { if (settings) setLocal(settings) }, [settings])
  const set = (k, v) => setLocal(p => ({ ...p, [k]: v }))

  async function save() {
    try { await onSave(local); setSaved(true); setTimeout(() => setSaved(false), 2500) }
    catch(e) { alert('Save failed: ' + e.message) }
  }

  return (
    <div style={{ maxWidth:'700px' }}>
      <div style={{ ...C.card, marginBottom:'16px' }}>
        <h3 style={{ fontSize:'.88rem',fontWeight:700,marginBottom:'4px',color:'var(--gold)' }}>🔗 Redirect Links</h3>
        <p style={{ fontSize:'.78rem',color:'var(--muted)',marginBottom:'16px',lineHeight:1.6 }}>
          After someone submits the form, they get redirected here. Paste your CPA or Stake link.
        </p>

        <Field label="Redirect Mode">
          <select style={C.select} value={local.mode||'cpa'} onChange={e => set('mode', e.target.value)}>
            <option value="cpa">Option A — CPA Offer Link only</option>
            <option value="stake">Option B — Stake Referral only</option>
            <option value="both">Rotate A/B — alternate between both</option>
          </select>
        </Field>
        <Field label="CPAgrip / CPA Offer Link">
          <input style={C.input} placeholder="https://www.cpagrip.com/show.php?l=0&u=..." value={local.cpaLink||''} onChange={e => set('cpaLink', e.target.value)} />
        </Field>
        <Field label="Stake.com Referral Link">
          <input style={C.input} placeholder="https://stake.com/?c=YOUR_REF_CODE" value={local.stakeLink||''} onChange={e => set('stakeLink', e.target.value)} />
        </Field>
        <Field label="Redirect Delay (seconds after form submit)">
          <input style={C.input} type="number" min="1" max="15" value={local.redirectDelay||3} onChange={e => set('redirectDelay', e.target.value)} />
        </Field>
        <Field label="Telegram Channel Link">
          <input style={C.input} placeholder="https://t.me/yourchannel" value={local.telegramLink||''} onChange={e => set('telegramLink', e.target.value)} />
        </Field>
        <Field label="Average CPA Rate ($ per conversion — for revenue estimate)">
          <input style={C.input} type="number" step="0.01" value={local.avgCpaRate||1.50} onChange={e => set('avgCpaRate', e.target.value)} />
        </Field>

        <button style={{ ...C.btn, marginTop:'4px' }} onClick={save}>
          {saved ? '✅ Saved!' : '💾 Save Links'}
        </button>
      </div>

      <div style={C.card}>
        <h3 style={{ fontSize:'.88rem',fontWeight:700,marginBottom:'8px' }}>💡 How the Redirect Works</h3>
        <div style={{ fontSize:'.82rem',color:'var(--muted)',lineHeight:1.9 }}>
          <p>1. Visitor sees your landing page</p>
          <p>2. They fill the form and click Submit</p>
          <p>3. Their email + WhatsApp is saved to your database</p>
          <p>4. Page shows "You're In!" for {local.redirectDelay||3} seconds</p>
          <p>5. They get automatically redirected to your <strong style={{color:'var(--gold)'}}>CPA offer or Stake link</strong></p>
          <p>6. If they register/deposit → you earn</p>
          <p>7. You also have their email to send prediction emails with your link</p>
        </div>
      </div>
    </div>
  )
}

// ─── SETTINGS TAB ─────────────────────────────────────────────────
function SettingsTab() {
  const [form, setForm] = useState({ current:'', newPwd:'', confirm:'' })
  const [msg, setMsg] = useState('')

  async function changePwd() {
    if (!form.current || !form.newPwd) { setMsg('❌ All fields required.'); return }
    if (form.newPwd !== form.confirm) { setMsg('❌ Passwords do not match.'); return }
    if (form.newPwd.length < 6) { setMsg('❌ Min 6 characters.'); return }
    try {
      await api.changePassword(form.current, form.newPwd)
      setMsg('✅ Password changed! Log in again.')
      setForm({ current:'', newPwd:'', confirm:'' })
      setTimeout(() => { localStorage.removeItem('wcp_token'); window.location.reload() }, 2000)
    } catch(e) { setMsg('❌ ' + e.message) }
  }

  return (
    <div style={{ maxWidth:'500px',display:'flex',flexDirection:'column',gap:'16px' }}>
      <div style={C.card}>
        <h3 style={{ fontSize:'.88rem',fontWeight:700,marginBottom:'4px' }}>🔒 Change Admin Password</h3>
        <p style={{ fontSize:'.78rem',color:'var(--muted)',marginBottom:'16px' }}>Change your dashboard login password.</p>
        <Field label="Current Password"><input style={C.input} type="password" value={form.current} onChange={e => setForm(p=>({...p,current:e.target.value}))} /></Field>
        <Field label="New Password"><input style={C.input} type="password" value={form.newPwd} onChange={e => setForm(p=>({...p,newPwd:e.target.value}))} /></Field>
        <Field label="Confirm New Password"><input style={C.input} type="password" value={form.confirm} onChange={e => setForm(p=>({...p,confirm:e.target.value}))} /></Field>
        <button style={C.btn} onClick={changePwd}>🔒 Update Password</button>
        {msg && <p style={{ fontSize:'.8rem',marginTop:'8px',color: msg.startsWith('✅')?'var(--green)':'var(--red)' }}>{msg}</p>}
      </div>

      <div style={C.card}>
        <h3 style={{ fontSize:'.88rem',fontWeight:700,marginBottom:'8px' }}>📧 SMTP Email Setup</h3>
        <div style={{ fontSize:'.82rem',color:'var(--muted)',lineHeight:1.9 }}>
          <p>To send prediction emails, add these to your Render backend environment variables:</p>
          <pre style={{ background:'var(--d2)',borderRadius:'6px',padding:'12px',marginTop:'10px',fontSize:'.78rem',overflowX:'auto' }}>
{`SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=yourgmail@gmail.com
SMTP_PASS=your_app_password
FROM_EMAIL=World Cup Tips <you@gmail.com>`}
          </pre>
          <p style={{ marginTop:'10px' }}>Use a Gmail App Password (not your normal password). Get one at: myaccount.google.com → Security → App Passwords</p>
        </div>
      </div>

      <div style={C.card}>
        <h3 style={{ fontSize:'.88rem',fontWeight:700,marginBottom:'8px' }}>ℹ️ System Info</h3>
        <div style={{ fontSize:'.82rem',color:'var(--muted)',lineHeight:2 }}>
          <p>Frontend: React + Vite → Vercel</p>
          <p>Backend: Node/Express → Render</p>
          <p>Database: MongoDB Atlas (free tier)</p>
          <p>API: {import.meta.env.VITE_API_URL || 'localhost:5000'}</p>
        </div>
      </div>
    </div>
  )
}

// ─── MAIN DASHBOARD ────────────────────────────────────────────────
export default function Dashboard({ onLogout }) {
  const [tab, setTab] = useState('overview')
  const [settings, setSettings] = useState(null)
  const [sideOpen, setSideOpen] = useState(false)

  useEffect(() => {
    api.getSettings().then(setSettings).catch(console.error)
  }, [])

  async function handleSave(data) {
    await api.saveSettings(data)
    setSettings(data)
  }

  const TAB_TITLES = { overview:'Overview', subscribers:'Subscribers', traffic:'Traffic', email:'Send Email', builder:'Page Builder', links:'Links & Offers', settings:'Settings' }

  return (
    <div style={{ display:'flex',minHeight:'100vh',background:'var(--dark)' }}>
      {/* Mobile overlay */}
      {sideOpen && <div onClick={() => setSideOpen(false)} style={{ position:'fixed',inset:0,background:'rgba(0,0,0,.6)',zIndex:49 }} />}

      {/* Sidebar */}
      <nav style={{ width:'220px',background:'var(--d2)',borderRight:'1px solid var(--border)',display:'flex',flexDirection:'column',flexShrink:0,position:'fixed',top:0,bottom:0,left:0,zIndex:50,transform: sideOpen ? 'translateX(0)' : window.innerWidth < 768 ? 'translateX(-100%)' : 'translateX(0)',transition:'transform .25s' }}>
        <div style={{ padding:'20px 20px 14px',borderBottom:'1px solid var(--border)' }}>
          <div style={{ fontFamily:"'Bebas Neue',sans-serif",fontSize:'1.4rem',color:'var(--gold)' }}>⚽ WC ADMIN</div>
          <div style={{ fontSize:'.7rem',color:'var(--muted)',letterSpacing:'1px' }}>PREDICTIONS DASHBOARD</div>
        </div>
        <div style={{ flex:1,padding:'16px 0',overflowY:'auto' }}>
          <div style={{ fontSize:'.65rem',fontWeight:700,letterSpacing:'2.5px',textTransform:'uppercase',color:'var(--muted)',padding:'10px 20px 6px' }}>Menu</div>
          {NAV.map(n => (
            <a key={n.id} onClick={() => { setTab(n.id); setSideOpen(false) }}
              style={{ display:'flex',alignItems:'center',gap:'10px',padding:'10px 20px',fontSize:'.88rem',fontWeight:500,color: tab===n.id ? 'var(--gold)' : 'rgba(232,236,240,.6)',cursor:'pointer',borderLeft: tab===n.id ? '2px solid var(--gold)' : '2px solid transparent',background: tab===n.id ? 'rgba(245,197,24,.06)' : 'transparent',transition:'all .15s' }}>
              <span>{n.icon}</span> {n.label}
            </a>
          ))}
        </div>
        <div style={{ padding:'16px 20px',borderTop:'1px solid var(--border)' }}>
          <button onClick={onLogout} style={{ width:'100%',background:'rgba(200,16,46,.15)',border:'1px solid rgba(200,16,46,.25)',color:'var(--red)',borderRadius:'6px',padding:'9px',fontSize:'.82rem',fontWeight:600,cursor:'pointer' }}>🚪 Logout</button>
        </div>
      </nav>

      {/* Main */}
      <main style={{ marginLeft: window.innerWidth < 768 ? 0 : '220px',flex:1,padding:'28px',overflowY:'auto',minWidth:0 }}>
        {/* Header */}
        <div style={{ display:'flex',alignItems:'center',gap:'14px',marginBottom:'28px' }}>
          <button onClick={() => setSideOpen(true)} style={{ display: window.innerWidth < 768 ? 'block' : 'none',background:'var(--d3)',border:'1px solid var(--border)',borderRadius:'7px',padding:'8px 10px',cursor:'pointer',fontSize:'1.1rem',color:'var(--text)' }}>☰</button>
          <h1 style={{ fontFamily:"'Bebas Neue',sans-serif",fontSize:'1.8rem',letterSpacing:'1px',flex:1 }}>{TAB_TITLES[tab]}</h1>
          <div style={{ display:'flex',alignItems:'center',gap:'6px',fontSize:'.75rem',color:'var(--green)',fontWeight:600 }}>
            <span style={{ width:'7px',height:'7px',borderRadius:'50%',background:'var(--green)',display:'inline-block',animation:'blink 1.5s ease-in-out infinite' }} /> Live
          </div>
        </div>

        {tab === 'overview' && <OverviewTab />}
        {tab === 'subscribers' && <SubscribersTab />}
        {tab === 'traffic' && <TrafficTab />}
        {tab === 'email' && <EmailTab />}
        {tab === 'builder' && <PageBuilderTab settings={settings} onSave={handleSave} />}
        {tab === 'links' && <LinksTab settings={settings} onSave={handleSave} />}
        {tab === 'settings' && <SettingsTab />}
      </main>

      <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:.3}}`}</style>
    </div>
  )
}
