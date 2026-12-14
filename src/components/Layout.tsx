import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useTheme } from '../lib/theme'
import { Avatar } from './Avatar'
import { IconCalendar, IconChat, IconHome, IconMoon, IconPlus, IconSun, IconUsers } from './Icons'

export function Layout() {
  const { profile, isLeader } = useAuth()
  const { theme, toggle } = useTheme()
  return (
    <div className="app">
      <header className="header">
        <Link to="/profil" aria-label="Min profil">
          {/* Default picture (user icon) until the member uploads their own */}
          <Avatar url={profile?.avatar_url} />
        </Link>
        <div className="actions">
          <button className="iconbtn" onClick={toggle} aria-label="Byt ljust/mörkt läge">
            {theme === 'dark' ? <IconSun /> : <IconMoon />}
          </button>
        </div>
      </header>
      <Outlet />
      <nav className="nav">
        <NavLink to="/" end aria-label="Hem"><IconHome /></NavLink>
        <NavLink to="/kalender" aria-label="Kalender"><IconCalendar /></NavLink>
        {isLeader && <NavLink to="/pass/nytt" className="plus" aria-label="Nytt pass"><IconPlus /></NavLink>}
        <NavLink to="/nyheter" aria-label="Nyheter"><IconChat /></NavLink>
        <NavLink to="/medlemmar" aria-label="Medlemmar"><IconUsers /></NavLink>
      </nav>
    </div>
  )
}

export function TopBar({ title, back = -1 }: { title: string; back?: string | -1 }) {
  return (
    <div className="topbar">
      <Link to={back as string} className="iconbtn" aria-label="Tillbaka" onClick={(e) => {
        if (back === -1) { e.preventDefault(); history.back() }
      }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 18l-6-6 6-6" /></svg>
      </Link>
      <h1>{title}</h1>
    </div>
  )
}
