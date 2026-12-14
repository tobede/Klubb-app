import { supabase } from './supabase'
import type { Activity, ActivityType, News, Profile, Route } from './types'

const ACTIVITY_SELECT = '*, route:routes(*), signups(*, profile:profiles(name, avatar_url))'

export async function listActivities(from: Date, to?: Date) {
  let q = supabase.from('activities').select(ACTIVITY_SELECT).gte('starts_at', from.toISOString()).order('starts_at')
  if (to) q = q.lt('starts_at', to.toISOString())
  const { data, error } = await q
  if (error) throw error
  return data as Activity[]
}

export async function getActivity(id: string) {
  const { data, error } = await supabase.from('activities').select(ACTIVITY_SELECT).eq('id', id).single()
  if (error) throw error
  return data as Activity
}

export interface ActivityInput {
  type: ActivityType
  title: string
  starts_at: string
  place: string
  description: string
  route_id: number | null
  pace_groups: string[]
}

export async function saveActivity(input: ActivityInput, id?: string) {
  const q = id
    ? supabase.from('activities').update({ ...input, updated_at: new Date().toISOString() }).eq('id', id).select('id').single()
    : supabase.from('activities').insert(input).select('id').single()
  const { data, error } = await q
  if (error) throw error
  return data.id as string
}

export async function deleteActivity(id: string) {
  const { error } = await supabase.from('activities').delete().eq('id', id)
  if (error) throw error
}

export async function setSignup(activityId: string, userId: string, status: 'yes' | 'no', paceGroup: string | null) {
  const { error } = await supabase.from('signups').upsert({
    activity_id: activityId, user_id: userId, status, pace_group: status === 'yes' ? paceGroup : null,
    updated_at: new Date().toISOString(),
  })
  if (error) throw error
}

export async function listNews(limit = 50) {
  const { data, error } = await supabase
    .from('news').select('id, title, body, created_at, author:profiles(name)')
    .order('created_at', { ascending: false }).limit(limit)
  if (error) throw error
  return data as unknown as News[]
}

export async function createNews(title: string, body: string) {
  const { error } = await supabase.from('news').insert({ title, body })
  if (error) throw error
}

export async function deleteNews(id: string) {
  const { error } = await supabase.from('news').delete().eq('id', id)
  if (error) throw error
}

export async function listMembers() {
  const { data, error } = await supabase.from('profiles').select('*').order('name')
  if (error) throw error
  return data as Profile[]
}

export async function updateProfile(id: string, patch: Partial<Profile>) {
  const { error } = await supabase.from('profiles').update(patch).eq('id', id)
  if (error) throw error
}

export async function uploadAvatar(userId: string, file: File) {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const path = `${userId}/avatar-${Date.now()}.${ext}`
  const { error } = await supabase.storage.from('avatars').upload(path, file, { upsert: true, contentType: file.type })
  if (error) throw error
  const { data } = supabase.storage.from('avatars').getPublicUrl(path)
  await updateProfile(userId, { avatar_url: data.publicUrl })
  return data.publicUrl
}

export async function searchRoutes(term: string) {
  const { data, error } = await supabase
    .from('routes').select('*')
    .or(`name.ilike.%${term.replace(/[%,()]/g, '')}%,category.ilike.%${term.replace(/[%,()]/g, '')}%`)
    .order('name').limit(8)
  if (error) throw error
  return data as Route[]
}

export async function countRoutes() {
  const { count } = await supabase.from('routes').select('id', { count: 'exact', head: true })
  return count ?? 0
}
