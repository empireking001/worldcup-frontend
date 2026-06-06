const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function getToken() {
  return localStorage.getItem('wcp_token')
}

async function req(method, path, body, auth = false) {
  const headers = { 'Content-Type': 'application/json' }
  if (auth) {
    const t = getToken()
    if (t) headers['Authorization'] = `Bearer ${t}`
  }
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}

export const api = {
  // Auth
  login: (password) => req('POST', '/api/auth/login', { password }),
  verify: () => req('GET', '/api/auth/verify', null, true),
  changePassword: (currentPassword, newPassword) =>
    req('POST', '/api/auth/change-password', { currentPassword, newPassword }, true),

  // Public
  subscribe: (data) => req('POST', '/api/subscribers', data),
  markCpa: (id) => req('PATCH', `/api/subscribers/${id}/cpa`, {}),
  pageview: (data) => req('POST', '/api/analytics/pageview', data),
  getSettings: () => req('GET', '/api/settings'),

  // Admin - subscribers
  getSubscribers: (params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return req('GET', `/api/subscribers?${qs}`, null, true)
  },
  deleteSubscriber: (id) => req('DELETE', `/api/subscribers/${id}`, null, true),
  clearSubscribers: () => req('DELETE', '/api/subscribers', null, true),
  exportCsv: () => {
    const token = getToken()
    window.open(`${BASE}/api/subscribers/export/csv?token=${token}`, '_blank')
    // actually we'll use fetch for proper auth header
    return fetch(`${BASE}/api/subscribers/export/csv`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then(r => r.blob()).then(blob => {
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `subscribers_${new Date().toISOString().slice(0,10)}.csv`
      a.click()
    })
  },

  // Admin - analytics
  getOverview: () => req('GET', '/api/analytics/overview', null, true),
  getTraffic: () => req('GET', '/api/analytics/traffic', null, true),

  // Admin - settings
  saveSettings: (data) => req('PUT', '/api/settings', data, true),

  // Admin - email
  sendTest: (data) => req('POST', '/api/email/test', data, true),
  broadcast: (data) => req('POST', '/api/email/broadcast', data, true),
}
