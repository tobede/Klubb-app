import { useEffect, useMemo, useState } from 'react'
import { ActivityItem } from '../components/ActivityItem'
import { useAuth } from '../lib/auth'
import { listActivities } from '../lib/data'
import { addDays, sameDay, startOfWeek } from '../lib/format'
import { ACTIVITY_TYPES, TYPE_LABEL, type Activity, type ActivityType } from '../lib/types'

const wd = ['Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör', 'Sön']
const monthFmt = new Intl.DateTimeFormat('sv-SE', { month: 'long', year: 'numeric' })

export function Calendar() {
  const { session } = useAuth()
  const today = new Date()
  const [week, setWeek] = useState(() => startOfWeek(today))
  const [day, setDay] = useState<Date | null>(today)
  const [filter, setFilter] = useState<ActivityType | null>(null)
  const [acts, setActs] = useState<Activity[]>([])

  useEffect(() => {
    listActivities(week, addDays(week, 7)).then(setActs).catch(() => setActs([]))
  }, [week])

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(week, i)), [week])
  const shown = acts.filter((a) => (!day || sameDay(new Date(a.starts_at), day)) && (!filter || a.type === filter))

  return (
    <>
      <h1>Kalender</h1>
      <div className="weeknav">
        <button className="pill" onClick={() => { setWeek(addDays(week, -7)); setDay(null) }}>‹</button>
        <b style={{ textTransform: 'capitalize' }}>{monthFmt.format(week)}</b>
        <button className="pill" onClick={() => { setWeek(addDays(week, 7)); setDay(null) }}>›</button>
      </div>
      <div className="week">
        {days.map((d, i) => {
          const has = acts.some((a) => sameDay(new Date(a.starts_at), d))
          return (
            <button key={i} className={day && sameDay(d, day) ? 'on' : ''} onClick={() => setDay(day && sameDay(d, day) ? null : d)}>
              <small>{wd[i]}</small>
              <span className={'ring' + (has ? ' has' : '') + (sameDay(d, today) ? ' today' : '')}>{d.getDate()}</span>
            </button>
          )
        })}
      </div>
      <div className="chips" style={{ marginBottom: 14 }}>
        <button className={'pill' + (!filter ? ' on' : '')} onClick={() => setFilter(null)}>Alla</button>
        {ACTIVITY_TYPES.map((t) => (
          <button key={t} className={'pill' + (filter === t ? ' on' : '')} onClick={() => setFilter(t)}>{TYPE_LABEL[t]}</button>
        ))}
      </div>
      <div className="list">
        {shown.length === 0 && <p className="muted">{day ? 'Inga pass den här dagen.' : 'Inga pass den här veckan.'}</p>}
        {shown.map((a) => <ActivityItem key={a.id} a={a} userId={session?.user.id} />)}
      </div>
    </>
  )
}
