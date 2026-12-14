import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ActivityItem } from '../components/ActivityItem'
import { useAuth } from '../lib/auth'
import { listActivities, listNews } from '../lib/data'
import { formatStamp, formatWhen } from '../lib/format'
import { TYPE_LABEL, type Activity, type News } from '../lib/types'

export function Home() {
  const { profile, session } = useAuth()
  const uid = session?.user.id
  const [acts, setActs] = useState<Activity[] | null>(null)
  const [news, setNews] = useState<News[]>([])
  const [tab, setTab] = useState<'all' | 'mine'>('all')
  const [error, setError] = useState('')

  useEffect(() => {
    listActivities(new Date(Date.now() - 2 * 3600e3)).then(setActs).catch((e) => setError(e.message))
    listNews(3).then(setNews).catch(() => {})
  }, [])

  const next = acts?.[0]
  const shown = (acts ?? []).filter((a) => tab === 'all' || a.signups?.some((s) => s.user_id === uid && s.status === 'yes'))
  const firstName = profile?.name?.split(' ')[0]

  return (
    <>
      <h1>Välkommen{firstName ? `, ${firstName}` : ''}</h1>
      {next ? (
        <Link to={`/pass/${next.id}`} className="hero" style={{ display: 'block' }}>
          <div className="label">Nästa pass · {TYPE_LABEL[next.type]}</div>
          <div className="title">{next.title}</div>
          <div className="meta">{formatWhen(next.starts_at)} · {next.place}</div>
          <div className="row">
            <span className="pill solid">Visa pass</span>
            <span className="pill">{next.signups?.filter((s) => s.status === 'yes').length ?? 0} kommer</span>
          </div>
        </Link>
      ) : (
        <div className="hero"><div className="title">Inga pass inlagda</div><div className="meta">När en ledare lägger upp ett pass syns det här.</div></div>
      )}

      <div className="segment">
        <button className={tab === 'all' ? 'on' : ''} onClick={() => setTab('all')}>Kommande</button>
        <button className={tab === 'mine' ? 'on' : ''} onClick={() => setTab('mine')}>Mina pass</button>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="list">
        {acts === null && <p className="muted">Laddar…</p>}
        {acts && shown.length === 0 && <p className="muted">Inget här än.</p>}
        {shown.slice(0, 8).map((a) => <ActivityItem key={a.id} a={a} userId={uid} />)}
      </div>

      <div className="row" style={{ marginTop: 8 }}>
        <h2>Nyheter</h2><span className="spacer" />
        <Link to="/nyheter" className="muted small">Visa alla</Link>
      </div>
      <div className="list">
        {news.length === 0 && <p className="muted">Inga nyheter än.</p>}
        {news.map((n) => (
          <Link key={n.id} to="/nyheter" className="card">
            <b>{n.title}</b>
            <div className="muted small">{formatStamp(n.created_at)}{n.author?.name ? ` · ${n.author.name}` : ''}</div>
          </Link>
        ))}
      </div>
    </>
  )
}
