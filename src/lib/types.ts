export type TargetType = 'kiez' | 'building'

export const KIEZ_CRITERIA = ['ruhe', 'sicherheit', 'sauberkeit', 'oepnv', 'einkaufen', 'gruen', 'nachbarschaft'] as const
export const BUILDING_CRITERIA = ['ruhe', 'zustand', 'heizung', 'sauberkeit', 'verwaltung', 'nachbarschaft'] as const

export type Ratings = Record<string, number> // criterion -> 1..5

export type Country = 'DE' | 'PL' | 'CZ'
export const COUNTRIES: Country[] = ['DE', 'PL', 'CZ']

/** A neighbourhood (Stadtteil / dzielnica / čtvrť) or a whole town. Created on first review. */
export interface Area {
  id: string
  name: string
  city: string
  country: Country
  lat: number
  lon: number
}

export interface Building {
  id: string
  osm_key: string
  address: string
  lat: number
  lon: number
  bezirk: string | null
  city?: string | null
  country?: string | null
  area_id?: string | null
  created_at?: string
}

export interface Review {
  id: string
  target_type: TargetType
  kiez_id: string | null
  building_id: string | null
  author_name: string
  ratings: Ratings
  text: string
  lived_from: number | null
  lived_to: number | null
  would_return: boolean | null
  verified: boolean
  status: 'published' | 'hidden'
  reply: string | null
  moderation_note?: string | null
  created_at: string
}

export type NewReview = Pick<Review, 'target_type' | 'kiez_id' | 'building_id' | 'author_name' | 'ratings' | 'text' | 'lived_from' | 'lived_to' | 'would_return'>

export interface Report {
  id: string
  review_id: string
  reason: string
  details: string
  contact: string
  reporter_name?: string | null
  good_faith?: boolean
  status: 'open' | 'kept' | 'removed'
  decision_note: string | null
  created_at: string
}

export const avg = (rs: Review[]): number | null => {
  const vals = rs.flatMap((r) => Object.values(r.ratings))
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null
}

export const avgBy = (rs: Review[], key: string): number | null => {
  const vals = rs.map((r) => r.ratings[key]).filter((v): v is number => typeof v === 'number')
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null
}
