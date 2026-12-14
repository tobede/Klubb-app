import { useState } from 'react'
import { updateProfile } from '../lib/data'
import { isConfigured, supabase } from '../lib/supabase'

type Mode = 'login' | 'signup' | 'reset'

const MESSAGES: Record<string, string> = {
  'Invalid login credentials': 'Fel e-post eller lösenord.',
  'User already registered': 'Det finns redan ett konto med den e-posten. Logga in i stället.',
  'Email not confirmed': 'Kontot är inte bekräftat än.',
}
const sv = (m: string) => MESSAGES[m] ?? (m.includes('rate limit') ? 'För många mejl just nu, försök igen om en stund.' : m)

export function Login() {
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [info, setInfo] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setError(''); setInfo('')
    const mail = email.trim()
    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email: mail, password })
      if (error) setError(sv(error.message))
    } else if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({ email: mail, password })
      if (error) setError(sv(error.message))
      else if (data.user && name.trim()) {
        // Profile row is created by a database trigger; set the chosen name on it.
        if (data.session) await updateProfile(data.user.id, { name: name.trim() }).catch(() => {})
        if (!data.session) setInfo('Kolla din e-post och bekräfta kontot, sen kan du logga in.')
      }
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(mail, { redirectTo: window.location.origin })
      if (error) setError(sv(error.message))
      else setInfo('Vi har skickat en länk för att välja nytt lösenord.')
    }
    setBusy(false)
  }

  const title = mode === 'login' ? 'Logga in' : mode === 'signup' ? 'Skapa konto' : 'Glömt lösenord'
  return (
    <div className="app" style={{ paddingTop: 60 }}>
      <div className="hero">
        <div className="label">Välkommen till</div>
        <div className="title">VeloMates</div>
        <div className="meta" style={{ fontWeight: 700, marginBottom: 6 }}>Starkare tillsammans.</div>
        <div className="meta">{mode === 'signup' ? 'Skapa ett konto med din e-post och ett lösenord.' : 'Logga in med din e-post och ditt lösenord.'}</div>
      </div>
      {!isConfigured && <p className="error">Appen är inte kopplad till Supabase än (se README).</p>}

      {mode !== 'reset' && (
        <div className="segment">
          <button className={mode === 'login' ? 'on' : ''} onClick={() => setMode('login')}>Logga in</button>
          <button className={mode === 'signup' ? 'on' : ''} onClick={() => setMode('signup')}>Skapa konto</button>
        </div>
      )}

      <form onSubmit={submit} style={{ marginTop: mode === 'reset' ? 18 : 0 }}>
        {mode === 'signup' && (
          <div className="field">
            <label htmlFor="name">Namn</label>
            <input id="name" className="input" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        )}
        <div className="field">
          <label htmlFor="email">E-post</label>
          <input id="email" className="input" type="email" required autoComplete="email"
            value={email} onChange={(e) => setEmail(e.target.value)} placeholder="namn@exempel.se" />
        </div>
        {mode !== 'reset' && (
          <div className="field">
            <label htmlFor="pw">Lösenord</label>
            <input id="pw" className="input" type="password" required minLength={6}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
        )}
        {error && <p className="error">{error}</p>}
        {info && <p className="muted">{info}</p>}
        <button className="pill primary" disabled={busy || !isConfigured} style={{ width: '100%', justifyContent: 'center', padding: 14 }}>
          {busy ? 'Vänta…' : mode === 'reset' ? 'Skicka länk' : title}
        </button>
      </form>
      <p className="center small" style={{ marginTop: 16 }}>
        {mode === 'reset'
          ? <button className="muted" onClick={() => setMode('login')}>Tillbaka till inloggning</button>
          : <button className="muted" onClick={() => setMode('reset')}>Glömt lösenord?</button>}
      </p>
    </div>
  )
}
