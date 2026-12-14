import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { IconRoute } from '../components/Icons'
import { TopBar } from '../components/Layout'
import { useAuth } from '../lib/auth'
import { deleteActivity, getActivity, setSignup } from '../lib/data'
import { formatWhen, mapsUrl, routeHost } from '../lib/format'
import { TYPE_LABEL, type Activity } from '../lib/types'

export function ActivityPage() {
  const { id } = useParams()
  const nav = useNavigate()
  const { session, profile, isLeader } = useAuth()
  const uid = session?.user.id
  const [a, setA] = useState<Activity | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    if (id) getActivity(id).then(setA).catch((e) => setError(e.message))
  }, [id])
  useEffect(load, [load])

  if (error) return <><TopBar title="Pass" /><p className="error">{error}</p></>
  if (!a) return <><TopBar title="Pass" /><p className="muted">Laddar…</p></>

  const mine = a.signups?.find((s) => s.user_id === uid)
  const yes = a.signups?.filter((s) => s.status === 'yes') ?? []
  const groups = a.pace_groups ?? []

  async function answer(status: 'yes' | 'no', group?: string | null) {
    if (!uid || !a) return
    setBusy(true)
    const g = group !== undefined ? group : mine?.pace_group ?? (profile?.default_group && groups.includes(profile.default_group) ? profile.default_group : groups[0] ?? null)
    try { await setSignup(a.id, uid, status, g); load() } catch (e) { setError((e as Error).message) }
    setBusy(false)
  }

  async function remove() {
    if (!a || !confirm('Ta bort passet?')) return
    await deleteActivity(a.id)
    nav('/')
  }

  return (
    <>
      <TopBar title={TYPE_LABEL[a.type]} />
      <div className="hero" style={{ marginTop: 12 }}>
        <div className="title">{a.title}</div>
        <div className="meta">{formatWhen(a.starts_at)}</div>
        <div className="row">
          {a.place && <a className="pill" href={mapsUrl(a.place)} target="_blank" rel="noreferrer">📍 {a.place}</a>}
        </div>
      </div>

      <div className="row" style={{ marginTop: 16 }}>
        <button className={'pill ' + (mine?.status === 'yes' ? 'ok on' : 'ok')} disabled={busy} onClick={() => answer('yes')}>Kommer</button>
        <button className={'pill ' + (mine?.status === 'no' ? 'bad on' : 'bad')} disabled={busy} onClick={() => answer('no')}>Kommer inte</button>
      </div>

      {mine?.status === 'yes' && groups.length > 0 && (
        <>
          <h2>Din tempogrupp</h2>
          <div className="chips">
            {groups.map((g) => (
              <button key={g} className={'pill' + (mine.pace_group === g ? ' on' : '')} disabled={busy} onClick={() => answer('yes', g)}>{g}</button>
            ))}
          </div>
        </>
      )}

      {a.route && (
        <>
          <h2>Rutt</h2>
          <a className="card item" href={a.route.url} target="_blank" rel="noreferrer">
            <span className="iconbtn"><IconRoute /></span>
            <div className="body">
              <b>{a.route.name}</b>
              <span className="muted small">{[a.route.km && `${a.route.km} km`, a.route.direction, `Öppna i ${routeHost(a.route.url)}`].filter(Boolean).join(' · ')}</span>
            </div>
          </a>
        </>
      )}

      {a.description && (
        <>
          <h2>Mer info</h2>
          <div className="card news-body">{a.description}</div>
        </>
      )}

      <h2>Kommer ({yes.length})</h2>
      <div className="list">
        {yes.length === 0 && <p className="muted">Ingen har anmält sig än.</p>}
        {yes.map((s) => (
          <div key={s.user_id} className="card item">
            <Avatar name={s.profile?.name} url={s.profile?.avatar_url} size="sm" />
            <div className="body"><b>{s.profile?.name || 'Medlem'}</b></div>
            {s.pace_group && <span className="tag">{s.pace_group}</span>}
          </div>
        ))}
      </div>

      {isLeader && (
        <div className="row" style={{ marginTop: 20 }}>
          <Link to={`/pass/${a.id}/redigera`} className="pill primary">Redigera pass</Link>
          <button className="pill bad" onClick={remove}>Ta bort</button>
        </div>
      )}
    </>
  )
}
