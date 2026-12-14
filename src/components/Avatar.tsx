import { initials } from '../lib/format'
import { IconUser } from './Icons'

export function Avatar({ name, url, size }: { name?: string; url?: string | null; size?: 'sm' | 'lg' }) {
  return (
    <span className={'avatar' + (size ? ' ' + size : '')}>
      {url ? <img src={url} alt="" /> : name ? initials(name) : <IconUser />}
    </span>
  )
}
