import { useEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { useI18n } from '../lib/i18n'
import type { Area, Building } from '../lib/types'

// Free vector tiles (OpenFreeMap). Loading them sends the visitor's IP address to a third party,
// so the map is only loaded after the visitor clicks (TDDDG § 25 / GDPR).
const STYLE = 'https://tiles.openfreemap.org/styles/positron'
const CONSENT_KEY = 'map-consent'

// Vite does not bundle MapLibre's worker file; it is copied to public/ (see package.json).
maplibregl.setWorkerUrl(new URL('./maplibre-gl-worker.mjs', document.baseURI).href)

export interface ScoredArea { area: Area; score: number | null; count: number }

interface Props {
  areas: ScoredArea[]
  buildings: Building[]
  onArea: (id: string) => void
  onBuilding: (id: string) => void
}

export function AreaMap(props: Props) {
  const { t } = useI18n()
  const [consent, setConsent] = useState(() => localStorage.getItem(CONSENT_KEY) === '1')
  const [remember, setRemember] = useState(true)
  if (!consent) {
    return (
      <div className="map map-consent">
        <div>
          <h3>{t('mapConsentTitle')}</h3>
          <p>{t('mapConsentText')}</p>
          <button onClick={() => { if (remember) localStorage.setItem(CONSENT_KEY, '1'); setConsent(true) }}>{t('mapConsentBtn')}</button>
          <label className="inline small"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> {t('mapConsentRemember')}</label>
        </div>
      </div>
    )
  }
  return <LiveMap {...props} />
}

function LiveMap({ areas, buildings, onArea, onBuilding }: Props) {
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<maplibregl.Map | null>(null)
  const markers = useRef<maplibregl.Marker[]>([])
  const cb = useRef({ onArea, onBuilding })
  cb.current = { onArea, onBuilding }

  useEffect(() => {
    if (!el.current) return
    const m = new maplibregl.Map({
      container: el.current, style: STYLE,
      bounds: [[5.8, 47.2], [24.2, 55.1]], fitBoundsOptions: { padding: 10 },
      attributionControl: { compact: true },
    })
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right')
    map.current = m
    return () => m.remove()
  }, [])

  useEffect(() => {
    const m = map.current
    if (!m) return
    markers.current.forEach((mk) => mk.remove())
    const areaMarkers = areas.map(({ area, score, count }) => {
      const pill = document.createElement('button')
      pill.className = 'map-pill'
      pill.title = `${area.name}, ${area.city} (${count})`
      pill.innerHTML = `<span>★</span> ${score == null ? '–' : score.toFixed(1)}`
      pill.onclick = (e) => { e.stopPropagation(); cb.current.onArea(area.id) }
      return new maplibregl.Marker({ element: pill }).setLngLat([area.lon, area.lat]).addTo(m)
    })
    const buildingMarkers = buildings.map((b) => {
      const dot = document.createElement('button')
      dot.className = 'building-dot'
      dot.title = b.address
      dot.onclick = (e) => { e.stopPropagation(); cb.current.onBuilding(b.id) }
      return new maplibregl.Marker({ element: dot }).setLngLat([b.lon, b.lat]).addTo(m)
    })
    markers.current = [...areaMarkers, ...buildingMarkers]
  }, [areas, buildings])

  return <div ref={el} className="map" />
}
