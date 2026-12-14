import { useEffect, useState } from 'react'
import { Avatar } from '../components/Avatar'
import { useAuth } from '../lib/auth'
import { listMembers, updateProfile } from '../lib/data'
import { ROLE_LABEL, type Profile, type Role } from '../lib/types'

export function Members() {
  const { isAdmin, session } = useAuth()
  const [members, setMembers] = useState<Profile[] | null>(null)
  const [q, setQ] = useState('')
  const [error, setError] = useState('')
  const load = () => { listMembers().then(setMembers).catch((e) => setError(e.message)) }
  useEffect(load, [])

  async function setRole(m: Profile, role: Role) {
    try { await updateProfile(m.id, { role }); load() } catch (e) { setError((e as Error).message) }
  }

  const shown = (members ?? []).filter((m) => m.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <>
      <h1>Medlemmar</h1>
      <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Sök medlem" style={{ marginBottom: 14 }} />
      {error && <p className="error">{error}</p>}
      <div className="list">
        {members === null && <p className="muted">Laddar…</p>}
        {shown.map((m) => (
          <div key={m.id} className="card item">
            <Avatar name={m.name} url={m.avatar_url} />
            <div className="body">
              <b>{m.name || 'Namnlös'}</b>
              <span className="muted small">{m.default_group ? `Tempo ${m.default_group}` : ROLE_LABEL[m.role]}</span>
            </div>
            {isAdmin && m.id !== session?.user.id ? (
              <select className="input" style={{ width: 'auto', padding: '8px 10px' }} value={m.role} onChange={(e) => setRole(m, e.target.value as Role)}>
                {(Object.keys(ROLE_LABEL) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
              </select>
            ) : (
              <span className="tag">{ROLE_LABEL[m.role]}</span>
            )}
          </div>
        ))}
      </div>
    </>
  )
}
