import { Link } from 'react-router-dom'
import { formatTime } from '../lib/format'
import type { Activity } from '../lib/types'

const dFmt = new Intl.DateTimeFormat('sv-SE', { weekday: 'short' })

export function ActivityItem({ a, userId }: { a: Activity; userId?: string }) {
  const d = new Date(a.starts_at)
  const yes = a.signups?.filter((s) => s.status === 'yes').length ?? 0
  const mine = a.signups?.find((s) => s.user_id === userId)?.status
  return (
    <Link to={`/pass/${a.id}`} className="card item">
      <div className="date"><small>{dFmt.format(d)}</small>{d.getDate()}</div>
      <div className="body">
        <b>{a.title}</b>
        <span className="muted small">{formatTime(a.starts_at)} · {a.place || 'Plats saknas'} · {yes} kommer</span>
      </div>
      {mine === 'yes' && <span className="tag" style={{ color: 'var(--ok)' }}>Kommer</span>}
      {mine === 'no' && <span className="tag">Kommer inte</span>}
    </Link>
  )
}
