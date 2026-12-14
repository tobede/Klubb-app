export type Role = 'member' | 'leader' | 'admin'
export type ActivityType = 'Klubbrunda' | 'Träning' | 'Lopp' | 'Möte'

export interface Profile {
  id: string
  name: string
  role: Role
  default_group: string | null
  avatar_url: string | null
}

export interface Route {
  id: number
  category: string
  name: string
  km: number | null
  direction: string | null
  url: string
}

export interface Signup {
  activity_id: string
  user_id: string
  status: 'yes' | 'no'
  pace_group: string | null
  profile?: { name: string; avatar_url: string | null } | null
}

export interface Activity {
  id: string
  type: ActivityType
  title: string
  starts_at: string
  place: string
  description: string
  route_id: number | null
  pace_groups: string[]
  route?: Route | null
  signups?: Signup[]
}

export interface News {
  id: string
  title: string
  body: string
  created_at: string
  author?: { name: string } | null
}

export const ACTIVITY_TYPES: ActivityType[] = ['Klubbrunda', 'Träning', 'Lopp', 'Möte']
export const DEFAULT_GROUPS = ['28 km/h', '30 km/h', '33 km/h']
export const ROLE_LABEL: Record<Role, string> = { member: 'Medlem', leader: 'Ledare', admin: 'Admin' }
// Display names. The database keeps the stored values ('Lopp' is shown as "Tävling").
export const TYPE_LABEL: Record<ActivityType, string> = {
  Klubbrunda: 'Klubbrunda', Träning: 'Träning', Lopp: 'Tävling', Möte: 'Möte',
}
