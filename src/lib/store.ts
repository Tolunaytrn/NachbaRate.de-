// Data access. Uses Supabase when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are set;
// otherwise a demo store that keeps everything in this browser's localStorage.
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js'
import type { Area, Building, NewReview, Report, Review } from './types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabase: SupabaseClient | null =
  url && key ? createClient(url, key, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true } }) : null

export const DEMO = !supabase

// ---------- demo (localStorage) ----------
const LS = 'nachbarate-demo-v1'
interface DemoDb { reviews: Review[]; buildings: Building[]; reports: Report[]; areas?: Area[] }
const load = (): DemoDb => {
  try { return JSON.parse(localStorage.getItem(LS) || '') as DemoDb } catch { return { reviews: [], buildings: [], reports: [] } }
}
const save = (db: DemoDb) => localStorage.setItem(LS, JSON.stringify(db))
const uid = () => crypto.randomUUID()
const now = () => new Date().toISOString()

// user_id is never readable by the public API (see schema.sql), so select columns explicitly.
const REVIEW_COLS = 'id,target_type,kiez_id,building_id,author_name,ratings,text,lived_from,lived_to,would_return,verified,status,reply,created_at'

const must = <T,>(r: { data: T | null; error: { message: string } | null }): T => {
  if (r.error) throw new Error(r.error.message)
  return r.data as T
}

// ---------- auth ----------
export async function currentUser(): Promise<User | null> {
  if (!supabase) return null
  const { data } = await supabase.auth.getUser()
  return data.user
}

export function onAuthChange(cb: (u: User | null) => void): () => void {
  if (!supabase) return () => {}
  const { data } = supabase.auth.onAuthStateChange((_e, s) => cb(s?.user ?? null))
  return () => data.subscription.unsubscribe()
}

export async function sendLoginLink(email: string): Promise<void> {
  if (!supabase) return
  const redirect = window.location.origin + window.location.pathname
  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect } })
  if (error) throw new Error(error.message)
}

// E-mail + password login. With "Confirm email" switched off in Supabase, no e-mail is sent at all.
export async function signUpWithPassword(email: string, password: string): Promise<'signed_in' | 'confirm_email'> {
  if (!supabase) return 'signed_in'
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) throw new Error(error.message)
  return data.session ? 'signed_in' : 'confirm_email'
}

export async function signInWithPassword(email: string, password: string): Promise<void> {
  if (!supabase) return
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw new Error(error.message)
}

export async function signOut() { await supabase?.auth.signOut() }

export async function isAdmin(): Promise<boolean> {
  if (!supabase) return true // demo: everyone may see the moderation panel
  const { data, error } = await supabase.rpc('is_admin')
  if (error) throw new Error(error.message)
  return data === true
}

// ---------- reviews ----------
export async function reviewsFor(target: { kiez_id?: string; building_id?: string }): Promise<Review[]> {
  if (!supabase) {
    return load().reviews
      .filter((r) => r.status === 'published' && (target.kiez_id ? r.kiez_id === target.kiez_id : r.building_id === target.building_id))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
  }
  let q = supabase.from('reviews').select(REVIEW_COLS).eq('status', 'published').order('created_at', { ascending: false })
  q = target.kiez_id ? q.eq('kiez_id', target.kiez_id) : q.eq('building_id', target.building_id!)
  return must(await q)
}

export async function allKiezReviews(): Promise<Review[]> {
  if (!supabase) return load().reviews.filter((r) => r.status === 'published' && r.target_type === 'kiez')
  return must(await supabase.from('reviews').select(REVIEW_COLS).eq('status', 'published').eq('target_type', 'kiez').limit(5000))
}

export async function addReview(r: NewReview): Promise<void> {
  if (!supabase) {
    const db = load()
    db.reviews.push({ ...r, id: uid(), verified: false, status: 'published', reply: null, created_at: now() })
    return save(db)
  }
  must(await supabase.from('reviews').insert(r))
}

export async function reviewById(id: string): Promise<Review | null> {
  if (!supabase) return load().reviews.find((r) => r.id === id) ?? null
  return must(await supabase.from('reviews').select(REVIEW_COLS).eq('id', id).maybeSingle())
}

// ---------- buildings ----------
export async function buildings(): Promise<Building[]> {
  if (!supabase) return load().buildings
  return must(await supabase.from('buildings').select('*').limit(5000))
}

export async function buildingById(id: string): Promise<Building | null> {
  if (!supabase) return load().buildings.find((b) => b.id === id) ?? null
  return must(await supabase.from('buildings').select('*').eq('id', id).maybeSingle())
}

export async function upsertBuilding(b: Omit<Building, 'id'>): Promise<Building> {
  if (!supabase) {
    const db = load()
    let found = db.buildings.find((x) => x.osm_key === b.osm_key)
    if (!found) { found = { ...b, id: uid(), created_at: now() }; db.buildings.push(found); save(db) }
    return found
  }
  const existing = must(await supabase.from('buildings').select('*').eq('osm_key', b.osm_key).maybeSingle()) as Building | null
  if (existing) return existing
  return must(await supabase.from('buildings').insert(b).select().single())
}

// ---------- reports (notice & action, DSA Art. 16/17) ----------
export async function addReport(r: Pick<Report, 'review_id' | 'reason' | 'details' | 'contact' | 'reporter_name' | 'good_faith'>): Promise<void> {
  if (!supabase) {
    const db = load()
    db.reports.push({ ...r, id: uid(), status: 'open', decision_note: null, created_at: now() })
    return save(db)
  }
  must(await supabase.from('reports').insert(r))
}

export async function openReports(): Promise<Report[]> {
  if (!supabase) return load().reports.filter((r) => r.status === 'open')
  return must(await supabase.from('reports').select('*').eq('status', 'open').order('created_at'))
}

export async function decideReport(report: Report, remove: boolean, note: string): Promise<void> {
  const status = remove ? 'removed' : 'kept'
  if (!supabase) {
    const db = load()
    const rep = db.reports.find((x) => x.id === report.id)
    if (rep) { rep.status = status; rep.decision_note = note }
    const rev = db.reviews.find((x) => x.id === report.review_id)
    if (rev && remove) { rev.status = 'hidden'; rev.moderation_note = note }
    return save(db)
  }
  must(await supabase.rpc('decide_report', { p_report_id: report.id, p_remove: remove, p_note: note }))
}

export async function latestReviews(limit = 50): Promise<Review[]> {
  if (!supabase) return load().reviews.slice(-limit).reverse()
  return must(await supabase.from('reviews').select(REVIEW_COLS).order('created_at', { ascending: false }).limit(limit))
}

export async function setReviewStatus(id: string, status: 'published' | 'hidden'): Promise<void> {
  return moderateReview(id, status, '')
}

export async function moderateReview(id: string, status: 'published' | 'hidden', note: string): Promise<void> {
  if (!supabase) {
    const db = load(); const r = db.reviews.find((x) => x.id === id); if (r) { r.status = status; r.moderation_note = note || null }; return save(db)
  }
  must(await supabase.rpc('moderate_review', { p_id: id, p_status: status, p_note: note }))
}

export async function setVerified(id: string, verified: boolean): Promise<void> {
  if (!supabase) {
    const db = load(); const r = db.reviews.find((x) => x.id === id); if (r) r.verified = verified; return save(db)
  }
  must(await supabase.from('reviews').update({ verified }).eq('id', id))
}

export async function setReply(id: string, reply: string): Promise<void> {
  if (!supabase) {
    const db = load(); const r = db.reviews.find((x) => x.id === id); if (r) r.reply = reply || null; return save(db)
  }
  must(await supabase.from('reviews').update({ reply: reply || null }).eq('id', id))
}

// ---------- areas (neighbourhoods in DE / PL / CZ) ----------
export async function areas(): Promise<Area[]> {
  if (!supabase) return load().areas ?? []
  return must(await supabase.from('areas').select('id,name,city,country,lat,lon').limit(10000))
}

export async function areaById(id: string): Promise<Area | null> {
  if (!supabase) return (load().areas ?? []).find((a) => a.id === id) ?? null
  return must(await supabase.from('areas').select('id,name,city,country,lat,lon').eq('id', id).maybeSingle())
}

export async function upsertArea(a: Area): Promise<void> {
  if (!supabase) {
    const db = load(); db.areas ??= []
    if (!db.areas.some((x) => x.id === a.id)) { db.areas.push(a); save(db) }
    return
  }
  const existing = must(await supabase.from('areas').select('id').eq('id', a.id).maybeSingle())
  if (!existing) must(await supabase.from('areas').insert(a))
}

// ---------- the user's own data (GDPR Art. 15, 17, 20; DSA Art. 17) ----------
export async function myReviews(): Promise<Review[]> {
  if (!supabase) return load().reviews
  return must(await supabase.rpc('my_reviews'))
}

export async function deleteMyReview(id: string): Promise<void> {
  if (!supabase) { const db = load(); db.reviews = db.reviews.filter((r) => r.id !== id); return save(db) }
  must(await supabase.rpc('delete_my_review', { p_id: id }))
}

export async function deleteMyAccount(): Promise<void> {
  if (!supabase) { localStorage.removeItem(LS); return }
  must(await supabase.rpc('delete_my_account'))
  await supabase.auth.signOut()
}
