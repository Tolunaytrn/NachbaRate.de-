// Resolves an area id to its metadata: database first, then the old Berlin-only ids from the
// first version of the site (e.g. "neukoelln"), so reviews written back then keep working.
import { kiezById } from '../data/berlin'
import { areaById } from './store'
import type { Area } from './types'

export function legacyArea(id: string): Area | null {
  const k = kiezById(id)
  return k ? { id, name: k.name, city: 'Berlin', country: 'DE', lat: 52.52, lon: 13.405 } : null
}

export async function resolveArea(id: string): Promise<Area | null> {
  return (await areaById(id).catch(() => null)) ?? legacyArea(id)
}

export const areaLabel = (a: Area) => (a.name === a.city ? a.city : `${a.name}, ${a.city}`)
