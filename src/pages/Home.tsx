import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AreaMap, type ScoredArea } from '../components/AreaMap'
import { PlaceSearch } from '../components/PlaceSearch'
import { Landing } from '../components/Landing'
import { Stars, fmt } from '../components/Stars'
import { useI18n } from '../lib/i18n'
import { legacyArea } from '../lib/areas'
import { countryName, type PlaceHit } from '../lib/geocode'
import { allKiezReviews, areas as loadAreas, buildings as loadBuildings } from '../lib/store'
import { COUNTRIES, avg, type Area, type Building, type Review } from '../lib/types'

export function Home() {
  const { t } = useI18n()
  const nav = useNavigate()
  const [reviews, setReviews] = useState<Review[]>([])
  const [areaList, setAreaList] = useState<Area[]>([])
  const [blds, setBlds] = useState<Building[]>([])

  useEffect(() => {
    allKiezReviews().then((r) => setReviews([...r].sort((a, b) => b.created_at.localeCompare(a.created_at)))).catch(() => {})
    loadAreas().then(setAreaList).catch(() => {})
    loadBuildings().then(setBlds).catch(() => {})
  }, [])

  const scored: ScoredArea[] = useMemo(() => {
    const byId: Record<string, Review[]> = {}
    for (const r of reviews) if (r.kiez_id) (byId[r.kiez_id] ??= []).push(r)
    const meta = new Map(areaList.map((a) => [a.id, a]))
    return Object.entries(byId).flatMap(([id, rs]) => {
      const area = meta.get(id) ?? legacyArea(id)
      return area ? [{ area, score: avg(rs), count: rs.length }] : []
    }).sort((a, b) => b.count - a.count)
  }, [reviews, areaList])

  const pick = (h: PlaceHit) => {
    if (h.kind === 'area') { nav(`/kiez/${h.area.id}`, { state: { area: h.area } }); return }
    const existing = blds.find((b) => b.osm_key === h.osm_key)
    if (existing) nav(`/haus/${existing.id}`)
    else nav('/bewerten', { state: { hit: h } })
  }

  return (
    <>
      <Landing reviews={reviews} nameOf={(id) => { const a = scored.find((x) => x.area.id === id)?.area; return a ? (a.name === a.city ? a.city : `${a.name}, ${a.city}`) : '' }} onRate={() => nav('/bewerten?type=kiez')}
        onExplore={() => document.getElementById('entdecken')?.scrollIntoView({ behavior: 'smooth' })} />

      <section className="hero" id="entdecken">
        <h2>{t('tagline')}</h2>
        <p>{t('heroText')}</p>
        <PlaceSearch onPick={pick} />
      </section>

      <AreaMap areas={scored} buildings={blds}
        onArea={(id) => nav(`/kiez/${id}`)} onBuilding={(id) => nav(`/haus/${id}`)} />

      <section>
        <h2>{t('districts')}</h2>
        {scored.length === 0 && <p className="muted">{t('noAreas')}</p>}
        {COUNTRIES.map((c) => {
          const inCountry = scored.filter((s) => s.area.country === c)
          if (!inCountry.length) return null
          const cities = [...new Set(inCountry.map((s) => s.area.city))]
          return (
            <div key={c} className="country-block">
              <h3>{countryName(c)}</h3>
              <div className="bezirke">
                {cities.map((city) => (
                  <div key={city} className="bezirk open">
                    <div className="bezirk-head static"><span>{city}</span></div>
                    <ul className="kieze">
                      {inCountry.filter((s) => s.area.city === city).map(({ area, score, count }) => (
                        <li key={area.id}>
                          <Link to={`/kiez/${area.id}`}>{area.name}</Link>
                          <span className="muted small"><Stars value={score} size={12} /> {fmt(score)} · {count}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </section>
    </>
  )
}
