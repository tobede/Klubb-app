import { useState } from 'react'
import { supabase } from '../lib/supabase'

// Shown after the member opens a "reset password" link.
export function SetPassword({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (error) setError(error.message)
    else onDone()
  }

  return (
    <div className="app" style={{ paddingTop: 60 }}>
      <h1>Välj nytt lösenord</h1>
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="pw">Nytt lösenord</label>
          <input id="pw" className="input" type="password" required minLength={6} autoComplete="new-password"
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p className="error">{error}</p>}
        <button className="pill primary" disabled={busy} style={{ width: '100%', justifyContent: 'center', padding: 14 }}>Spara</button>
      </form>
    </div>
  )
}
