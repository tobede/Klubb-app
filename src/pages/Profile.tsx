import { useEffect, useState } from 'react'
import { Avatar } from '../components/Avatar'
import { TopBar } from '../components/Layout'
import { useAuth } from '../lib/auth'
import { updateProfile, uploadAvatar } from '../lib/data'
import { supabase } from '../lib/supabase'
import { DEFAULT_GROUPS, ROLE_LABEL } from '../lib/types'

export function Profile() {
  const { profile, session, refreshProfile } = useAuth()
  const [name, setName] = useState('')
  const [group, setGroup] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setName(profile?.name ?? ''); setGroup(profile?.default_group ?? '')
  }, [profile])

  if (!profile || !session) return null

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setMsg('')
    try { await updateProfile(profile!.id, { name: name.trim(), default_group: group || null }); await refreshProfile(); setMsg('Sparat') }
    catch (err) { setMsg((err as Error).message) }
    setBusy(false)
  }

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    if (f.size > 5 * 1024 * 1024) { setMsg('Bilden är för stor (max 5 MB).'); return }
    setBusy(true); setMsg('')
    try { await uploadAvatar(profile!.id, f); await refreshProfile() } catch (err) { setMsg((err as Error).message) }
    setBusy(false)
  }

  async function removePic() {
    await updateProfile(profile!.id, { avatar_url: null }); await refreshProfile()
  }

  return (
    <form onSubmit={save}>
      <TopBar title="Min profil" />
      <div className="center" style={{ margin: '20px 0' }}>
        <label style={{ cursor: 'pointer', display: 'inline-block' }}>
          <Avatar url={profile.avatar_url} size="lg" />
          <input type="file" accept="image/*" hidden onChange={pick} />
          <div className="muted small" style={{ marginTop: 8 }}>{busy ? 'Laddar upp…' : 'Tryck för att byta bild'}</div>
        </label>
        {profile.avatar_url && <div><button type="button" className="muted small" onClick={removePic}>Använd standardbild</button></div>}
        <div style={{ marginTop: 6 }}><span className="tag">{ROLE_LABEL[profile.role]}</span></div>
      </div>
      <div className="field">
        <label htmlFor="n">Namn</label>
        <input id="n" className="input" required value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="field">
        <label>Min vanliga tempogrupp</label>
        <div className="chips">
          {DEFAULT_GROUPS.map((g) => (
            <button type="button" key={g} className={'pill' + (group === g ? ' on' : '')} onClick={() => setGroup(group === g ? '' : g)}>{g}</button>
          ))}
        </div>
      </div>
      <p className="muted small">Inloggad som {session.user.email}</p>
      {msg && <p className={msg === 'Sparat' ? 'muted' : 'error'}>{msg}</p>}
      <div className="row">
        <button className="pill primary" disabled={busy}>Spara</button>
        <span className="spacer" />
        <button type="button" className="pill bad" onClick={() => supabase.auth.signOut()}>Logga ut</button>
      </div>
    </form>
  )
}
