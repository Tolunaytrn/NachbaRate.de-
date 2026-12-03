import { useEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { Building } from '../lib/types'

// Free vector tiles (OpenFreeMap, no API key) + Berlin district polygons coloured by average Kiez score.
const STYLE = 'https://tiles.openfreemap.org/styles/positron'

// Vite does not bundle MapLibre's worker file, so it is copied to public/ (see package.json prebuild)
// and loaded from next to index.html.
maplibregl.setWorkerUrl(new URL('./maplibre-gl-worker.mjs', document.baseURI).href)

interface Props {
  bezirkScores: Record<string, number | null>
  buildings: Building[]
  onBezirk: (name: string) => void
  onBuilding: (id: string) => void
}

export function BerlinMap({ bezirkScores, buildings, onBezirk, onBuilding }: Props) {
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<maplibregl.Map | null>(null)
  const markers = useRef<maplibregl.Marker[]>([])
  const [ready, setReady] = useState(false)
  const cb = useRef({ onBezirk, onBuilding })
  cb.current = { onBezirk, onBuilding }

  useEffect(() => {
    if (!el.current) return
    const m = new maplibregl.Map({ container: el.current, style: STYLE, bounds: [[13.09, 52.34], [13.76, 52.68]], fitBoundsOptions: { padding: 8 }, attributionControl: { compact: true } })
    map.current = m
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right')
    m.on('load', async () => {
      const gj = await (await fetch('./bezirke.geojson')).json()
      m.addSource('bezirke', { type: 'geojson', data: gj, promoteId: 'name' })
      m.addLayer({ id: 'bezirke-fill', type: 'fill', source: 'bezirke', paint: {
        'fill-color': ['case', ['==', ['feature-state', 'score'], null], '#cfd8dc',
          ['interpolate', ['linear'], ['feature-state', 'score'], 1, '#e57373', 3, '#ffd54f', 5, '#66bb6a']],
        'fill-opacity': ['case', ['boolean', ['feature-state', 'hover'], false], 0.6, 0.38],
      } })
      m.addLayer({ id: 'bezirke-line', type: 'line', source: 'bezirke', paint: { 'line-color': '#37474f', 'line-width': 1 } })
      let hovered: string | null = null
      m.on('mousemove', 'bezirke-fill', (e) => {
        const id = e.features?.[0]?.id as string | undefined
        if (hovered && hovered !== id) m.setFeatureState({ source: 'bezirke', id: hovered }, { hover: false })
        if (id) { hovered = id; m.setFeatureState({ source: 'bezirke', id }, { hover: true }) }
        m.getCanvas().style.cursor = 'pointer'
      })
      m.on('mouseleave', 'bezirke-fill', () => {
        if (hovered) m.setFeatureState({ source: 'bezirke', id: hovered }, { hover: false })
        hovered = null; m.getCanvas().style.cursor = ''
      })
      m.on('click', 'bezirke-fill', (e) => { const id = e.features?.[0]?.id; if (id) cb.current.onBezirk(String(id)) })
      setReady(true)
    })
    return () => m.remove()
  }, [])

  // scores -> feature state
  useEffect(() => {
    const m = map.current
    if (!m || !ready) return
    for (const [name, sc] of Object.entries(bezirkScores)) m.setFeatureState({ source: 'bezirke', id: name }, { score: sc })
  }, [bezirkScores, ready])

  // building markers
  useEffect(() => {
    const m = map.current
    if (!m) return
    markers.current.forEach((mk) => mk.remove())
    markers.current = buildings.map((b) => {
      const dot = document.createElement('button')
      dot.className = 'building-dot'
      dot.title = b.address
      dot.onclick = (e) => { e.stopPropagation(); cb.current.onBuilding(b.id) }
      return new maplibregl.Marker({ element: dot }).setLngLat([b.lon, b.lat]).addTo(m)
    })
  }, [buildings])

  return <div ref={el} className="map" />
}
