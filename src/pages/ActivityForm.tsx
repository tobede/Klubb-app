import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { TopBar } from '../components/Layout'
import { useAuth } from '../lib/auth'
import { getActivity, saveActivity, searchRoutes } from '../lib/data'
import { addDays, toLocalInput } from '../lib/format'
import { ACTIVITY_TYPES, DEFAULT_GROUPS, TYPE_LABEL, type ActivityType, type Route } from '../lib/types'

function defaultStart() {
  const d = addDays(new Date(), 1)
  d.setHours(18, 0, 0, 0)
  return toLocalInput(d.toISOString())
}

export function ActivityForm() {
  const { id } = useParams()
  const nav = useNavigate()
  const { isLeader } = useAuth()
  const [type, setType] = useState<ActivityType>('Klubbrunda')
  const [title, setTitle] = useState('')
  const [when, setWhen] = useState(defaultStart)
  const [place, setPlace] = useState('')
  const [description, setDescription] = useState('')
  const [route, setRoute] = useState<Route | null>(null)
  const [groups, setGroups] = useState<string[]>(DEFAULT_GROUPS)
  const [newGroup, setNewGroup] = useState('')
  const [term, setTerm] = useState('')
  const [hits, setHits] = useState<Route[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!id) return
    getActivity(id).then((a) => {
      setType(a.type); setTitle(a.title); setWhen(toLocalInput(a.starts_at)); setPlace(a.place)
      setDescription(a.description); setRoute(a.route ?? null); setGroups(a.pace_groups ?? [])
    }).catch((e) => setError(e.message))
  }, [id])

  useEffect(() => {
    if (term.trim().length < 2) { setHits([]); return }
    const t = setTimeout(() => searchRoutes(term.trim()).then(setHits).catch(() => setHits([])), 250)
    return () => clearTimeout(t)
  }, [term])

  if (!isLeader) return <><TopBar title="Nytt pass" /><p className="muted">Bara ledare kan skapa och ändra pass.</p></>

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      const saved = await saveActivity({
        type, title: title.trim(), starts_at: new Date(when).toISOString(), place: place.trim(),
        description: description.trim(), route_id: route?.id ?? null, pace_groups: groups,
      }, id)
      nav(`/pass/${saved}`, { replace: true })
    } catch (err) {
      setError((err as Error).message); setBusy(false)
    }
  }

  function addGroup() {
    const g = newGroup.trim()
    if (g && !groups.includes(g)) setGroups([...groups, g])
    setNewGroup('')
  }

  return (
    <form onSubmit={submit}>
      <TopBar title={id ? 'Redigera pass' : 'Nytt pass'} />
      <div style={{ height: 12 }} />
      <div className="field">
        <label>Typ</label>
        <div className="chips">
          {ACTIVITY_TYPES.map((t) => (
            <button type="button" key={t} className={'pill' + (type === t ? ' on' : '')} onClick={() => setType(t)}>{TYPE_LABEL[t]}</button>
          ))}
        </div>
      </div>
      <div className="field">
        <label htmlFor="title">Titel</label>
        <input id="title" className="input" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="t.ex. Tisdagsrundan" />
      </div>
      <div className="field">
        <label htmlFor="when">När</label>
        <input id="when" className="input" type="datetime-local" required value={when} onChange={(e) => setWhen(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="place">Plats</label>
        <input id="place" className="input" value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Adress eller mötesplats, visas på Google Maps" />
      </div>
      <div className="field">
        <label htmlFor="route">Rutt</label>
        {route ? (
          <div className="card item">
            <div className="body"><b>{route.name}</b><span className="muted small">{route.km ? `${route.km} km · ` : ''}{route.category}</span></div>
            <button type="button" className="pill" onClick={() => setRoute(null)}>Byt</button>
          </div>
        ) : (
          <>
            <input id="route" className="input" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Sök bland klubbens rutter" />
            {hits.length > 0 && (
              <div className="suggest">
                {hits.map((r) => (
                  <button type="button" key={r.id} onClick={() => { setRoute(r); setTerm(''); setHits([]) }}>
                    <b>{r.name}</b> <span className="muted small">{r.km ? `${r.km} km · ` : ''}{r.category}</span>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
      <div className="field">
        <label>Tempogrupper</label>
        <div className="chips">
          {groups.map((g) => (
            <button type="button" key={g} className="pill on" onClick={() => setGroups(groups.filter((x) => x !== g))} title="Ta bort">{g} ✕</button>
          ))}
        </div>
        <div className="row">
          <input className="input" style={{ flex: 1 }} value={newGroup} onChange={(e) => setNewGroup(e.target.value)} placeholder="Lägg till, t.ex. 25 km/h"
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addGroup() } }} />
          <button type="button" className="pill" onClick={addGroup}>Lägg till</button>
        </div>
      </div>
      <div className="field">
        <label htmlFor="desc">Mer info</label>
        <textarea id="desc" className="input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Tempo, fika, vad man ska ta med…" />
      </div>
      {error && <p className="error">{error}</p>}
      <button className="pill primary" disabled={busy} style={{ width: '100%', justifyContent: 'center', padding: 14 }}>
        {busy ? 'Sparar…' : id ? 'Spara ändringar' : 'Skapa pass'}
      </button>
    </form>
  )
}
