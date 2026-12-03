import { useEffect, useState } from 'react'
import { useI18n } from '../lib/i18n'
import { searchAddress, searchAreas, searchPlaces, type PlaceHit } from '../lib/geocode'

type Mode = 'any' | 'area' | 'house'

export function PlaceSearch({ onPick, mode = 'any', placeholder }: { onPick: (h: PlaceHit) => void; mode?: Mode; placeholder?: string }) {
  const { t } = useI18n()
  const [q, setQ] = useState('')
  const [hits, setHits] = useState<PlaceHit[]>([])
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    if (q.trim().length < 3) { setHits([]); setSearched(false); return }
    const id = setTimeout(async () => {
      try {
        setHits(mode === 'area' ? await searchAreas(q) : mode === 'house' ? await searchAddress(q) : await searchPlaces(q))
      } catch { setHits([]) }
      setSearched(true)
    }, 400)
    return () => clearTimeout(id)
  }, [q, mode])

  const ph = placeholder ?? (mode === 'area' ? t('searchArea') : mode === 'house' ? t('searchHouse') : t('searchAddress'))
  return (
    <div className="address-search">
      <input type="search" placeholder={ph} value={q} onChange={(e) => setQ(e.target.value)} aria-label={ph} />
      {hits.length > 0 && (
        <ul className="hits">
          {hits.map((h) => (
            <li key={h.kind === 'area' ? h.area.id : h.osm_key}>
              <button type="button" onClick={() => { onPick(h); setQ(''); setHits([]) }}>
                <span className="hit-kind">{h.kind === 'area' ? '◎' : '⌂'}</span> {h.kind === 'area' ? h.label : h.address}
              </button>
            </li>
          ))}
        </ul>
      )}
      {searched && hits.length === 0 && <div className="muted small">{t('noResults')}</div>}
      <div className="muted small search-note">{t('searchNote')}</div>
    </div>
  )
}
