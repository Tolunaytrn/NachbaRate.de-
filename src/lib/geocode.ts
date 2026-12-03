// Address search via Photon (OpenStreetMap-based, free, no API key), limited to Berlin.
import { BERLIN_BBOX } from '../data/berlin'

export interface AddressHit { osm_key: string; address: string; lat: number; lon: number; bezirk: string | null; type: string }

interface PhotonFeature {
  geometry: { coordinates: [number, number] }
  properties: { osm_type: string; osm_id: number; type?: string; street?: string; name?: string; housenumber?: string; postcode?: string; city?: string; district?: string; county?: string }
}

export async function searchAddress(q: string, lang: string): Promise<AddressHit[]> {
  if (q.trim().length < 3) return []
  const bbox = BERLIN_BBOX.join(',')
  const l = ['de', 'en', 'fr'].includes(lang) ? lang : 'de'
  const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q + ' Berlin')}&bbox=${bbox}&limit=8&lang=${l}&layer=house`)
  if (!res.ok) return []
  const json = (await res.json()) as { features: PhotonFeature[] }
  return json.features
    .filter((f) => f.properties.housenumber && (f.properties.city === 'Berlin' || f.properties.county === 'Berlin' || !f.properties.city))
    .map((f) => {
      const p = f.properties
      const street = p.street ?? p.name ?? ''
      return {
        osm_key: `${p.osm_type}${p.osm_id}`,
        address: `${street} ${p.housenumber}, ${p.postcode ?? ''} Berlin`.replace(/\s+/g, ' ').trim(),
        lat: f.geometry.coordinates[1],
        lon: f.geometry.coordinates[0],
        bezirk: p.district ?? null,
        type: p.type ?? 'house',
      }
    })
}
