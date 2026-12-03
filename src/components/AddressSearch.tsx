import { useEffect, useState } from 'react'
import { useI18n } from '../lib/i18n'
import { searchAddress, type AddressHit } from '../lib/geocode'

export function AddressSearch({ onPick }: { onPick: (h: AddressHit) => void }) {
  const { t, lang } = useI18n()
  const [q, setQ] = useState('')
  const [hits, setHits] = useState<AddressHit[]>([])
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    if (q.trim().length < 3) { setHits([]); setSearched(false); return }
    const id = setTimeout(async () => {
      try { setHits(await searchAddress(q, lang)) } catch { setHits([]) }
      setSearched(true)
    }, 400)
    return () => clearTimeout(id)
  }, [q, lang])

  return (
    <div className="address-search">
      <input type="search" placeholder={t('searchAddress')} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t('searchAddress')} />
      {hits.length > 0 && (
        <ul className="hits">
          {hits.map((h) => (
            <li key={h.osm_key}><button type="button" onClick={() => { onPick(h); setQ(''); setHits([]) }}>{h.address}</button></li>
          ))}
        </ul>
      )}
      {searched && hits.length === 0 && <div className="muted small">{t('noResults')}</div>}
    </div>
  )
}
