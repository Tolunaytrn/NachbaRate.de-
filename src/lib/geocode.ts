// Place search via Photon (OpenStreetMap data, komoot GmbH, Germany). No API key, no cookies.
// Covers Germany, Poland and the Czech Republic. Names are requested in the local language
// ("default"), so the ids we derive from them are the same whatever language the visitor uses.
import { slug } from '../data/berlin'
import type { Area, Country } from './types'

const BBOX = '5.8,47.2,24.2,55.1' // DE + PL + CZ
const ALLOWED: Country[] = ['DE', 'PL', 'CZ']

export interface AddressHit { kind: 'house'; osm_key: string; address: string; lat: number; lon: number; bezirk: string | null; city: string; country: Country; area: Area | null }
export interface AreaHit { kind: 'area'; area: Area; label: string }
export type PlaceHit = AddressHit | AreaHit

interface PhotonFeature {
  geometry: { coordinates: [number, number] }
  properties: {
    osm_type: string; osm_id: number; type?: string; countrycode?: string
    name?: string; street?: string; housenumber?: string; postcode?: string
    city?: string; town?: string; village?: string; district?: string; locality?: string; county?: string; state?: string
  }
}

export const areaId = (country: string, city: string, name: string) =>
  [country.toLowerCase(), slug(city), name && name !== city ? slug(name) : ''].filter(Boolean).join('-')

const COUNTRY_NAME: Record<Country, string> = { DE: 'Deutschland', PL: 'Polska', CZ: 'Česko' }
export const countryName = (c: string) => COUNTRY_NAME[c as Country] ?? c

async function photon(q: string, layers: string[]): Promise<PhotonFeature[]> {
  if (q.trim().length < 3) return []
  const params = new URLSearchParams({ q, bbox: BBOX, limit: '12', lang: 'default' })
  layers.forEach((l) => params.append('layer', l))
  const res = await fetch(`https://photon.komoot.io/api/?${params}`)
  if (!res.ok) return []
  const json = (await res.json()) as { features: PhotonFeature[] }
  return json.features.filter((f) => ALLOWED.includes((f.properties.countrycode ?? '').toUpperCase() as Country))
}

function toArea(f: PhotonFeature): Area | null {
  const p = f.properties
  const country = (p.countrycode ?? '').toUpperCase() as Country
  const isTown = p.type === 'city' || p.type === 'town' || p.type === 'village'
  const city = isTown ? p.name : (p.city ?? p.town ?? p.village ?? p.county)
  const name = isTown ? p.name : (p.name ?? p.district ?? p.locality)
  if (!city || !name) return null
  return { id: areaId(country, city, name), name, city, country, lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0] }
}

export async function searchAreas(q: string): Promise<AreaHit[]> {
  const feats = await photon(q, ['city', 'district', 'locality'])
  const seen = new Set<string>()
  return feats.flatMap((f) => {
    const a = toArea(f)
    if (!a || seen.has(a.id)) return []
    seen.add(a.id)
    return [{ kind: 'area' as const, area: a, label: a.name === a.city ? `${a.city}, ${countryName(a.country)}` : `${a.name}, ${a.city}, ${countryName(a.country)}` }]
  })
}

export async function searchAddress(q: string): Promise<AddressHit[]> {
  const feats = await photon(q, ['house'])
  return feats.filter((f) => f.properties.housenumber).map((f) => {
    const p = f.properties
    const country = (p.countrycode ?? '').toUpperCase() as Country
    const city = p.city ?? p.town ?? p.village ?? p.county ?? ''
    const street = p.street ?? p.name ?? ''
    const quarter = p.district ?? p.locality ?? null
    const lat = f.geometry.coordinates[1], lon = f.geometry.coordinates[0]
    return {
      kind: 'house' as const,
      osm_key: `${p.osm_type}${p.osm_id}`,
      address: `${street} ${p.housenumber}, ${p.postcode ?? ''} ${city}`.replace(/\s+/g, ' ').trim(),
      lat, lon, bezirk: quarter, city, country,
      area: city ? { id: areaId(country, city, quarter ?? city), name: quarter ?? city, city, country, lat, lon } : null,
    }
  })
}

export async function searchPlaces(q: string): Promise<PlaceHit[]> {
  // A house number in the query means the user is looking for a building.
  if (/\d/.test(q)) {
    const houses = await searchAddress(q)
    if (houses.length) return houses
  }
  const [areasHits, houses] = await Promise.all([searchAreas(q), /\d/.test(q) ? Promise.resolve([]) : searchAddress(q)])
  return [...areasHits, ...houses.slice(0, 3)]
}
