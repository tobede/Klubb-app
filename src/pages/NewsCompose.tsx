import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TopBar } from '../components/Layout'
import { useAuth } from '../lib/auth'
import { createNews } from '../lib/data'

export function NewsCompose() {
  const nav = useNavigate()
  const { isLeader } = useAuth()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!isLeader) return <><TopBar title="Skriv nyhet" /><p className="muted">Bara ledare kan skriva nyheter.</p></>

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    try { await createNews(title.trim(), body.trim()); nav('/nyheter', { replace: true }) }
    catch (err) { setError((err as Error).message); setBusy(false) }
  }

  return (
    <form onSubmit={submit}>
      <TopBar title="Skriv nyhet" />
      <div style={{ height: 12 }} />
      <div className="field">
        <label htmlFor="t">Rubrik</label>
        <input id="t" className="input" required value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="b">Text</label>
        <textarea id="b" className="input" required value={body} onChange={(e) => setBody(e.target.value)} style={{ minHeight: 200 }} />
      </div>
      {error && <p className="error">{error}</p>}
      <button className="pill primary" disabled={busy} style={{ width: '100%', justifyContent: 'center', padding: 14 }}>
        {busy ? 'Publicerar…' : 'Publicera'}
      </button>
    </form>
  )
}
