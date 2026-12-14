import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { deleteNews, listNews } from '../lib/data'
import { formatStamp } from '../lib/format'
import type { News as NewsT } from '../lib/types'

export function News() {
  const { isLeader } = useAuth()
  const [news, setNews] = useState<NewsT[] | null>(null)
  const [error, setError] = useState('')
  const load = () => { listNews().then(setNews).catch((e) => setError(e.message)) }
  useEffect(load, [])

  async function remove(id: string) {
    if (!confirm('Ta bort nyheten?')) return
    await deleteNews(id); load()
  }

  return (
    <>
      <div className="row"><h1>Nyheter</h1><span className="spacer" />
        {isLeader && <Link to="/nyheter/ny" className="pill primary">+ Skriv nyhet</Link>}
      </div>
      {error && <p className="error">{error}</p>}
      <div className="list">
        {news === null && <p className="muted">Laddar…</p>}
        {news?.length === 0 && <p className="muted">Inga nyheter än.</p>}
        {news?.map((n) => (
          <article key={n.id} className="card">
            <b>{n.title}</b>
            <div className="muted small">{formatStamp(n.created_at)}{n.author?.name ? ` · ${n.author.name}` : ''}</div>
            <div className="news-body">{n.body}</div>
            {isLeader && <button className="muted small" style={{ marginTop: 8 }} onClick={() => remove(n.id)}>Ta bort</button>}
          </article>
        ))}
      </div>
    </>
  )
}
