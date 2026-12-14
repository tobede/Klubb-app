import { useState } from 'react'
import { isConfigured, supabase } from '../lib/supabase'

export function Login() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setError('')
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    })
    setBusy(false)
    if (error) setError(error.message)
    else setSent(true)
  }

  return (
    <div className="app" style={{ paddingTop: 60 }}>
      <div className="hero">
        <div className="label">Klubbapp</div>
        <div className="title">Välkommen</div>
        <div className="meta">Logga in med din e-post. Du får en länk, ingen kod att komma ihåg.</div>
      </div>
      {!isConfigured && (
        <p className="error">Appen är inte kopplad till Supabase än. Fyll i VITE_SUPABASE_URL och VITE_SUPABASE_ANON_KEY (se README).</p>
      )}
      {sent ? (
        <div className="card" style={{ marginTop: 18 }}>
          <b>Kolla din e-post</b>
          <p className="muted">Vi har skickat en inloggningslänk till {email}. Öppna den på den här enheten.</p>
        </div>
      ) : (
        <form onSubmit={submit} style={{ marginTop: 18 }}>
          <div className="field">
            <label htmlFor="email">E-post</label>
            <input id="email" className="input" type="email" required autoComplete="email"
              value={email} onChange={(e) => setEmail(e.target.value)} placeholder="namn@exempel.se" />
          </div>
          {error && <p className="error">{error}</p>}
          <button className="pill primary" disabled={busy || !isConfigured} style={{ width: '100%', justifyContent: 'center', padding: 14 }}>
            {busy ? 'Skickar…' : 'Skicka inloggningslänk'}
          </button>
        </form>
      )}
    </div>
  )
}
