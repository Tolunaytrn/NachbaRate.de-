import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BerlinMap } from '../components/BerlinMap'
import { AddressSearch } from '../components/AddressSearch'
import { Landing } from '../components/Landing'
import { Stars, fmt } from '../components/Stars'
import { BEZIRKE, KIEZE } from '../data/berlin'
import { useI18n } from '../lib/i18n'
import { allKiezReviews, buildings as loadBuildings } from '../lib/store'
import { avg, type Building, type Review } from '../lib/types'

export function Home() {
  const { t } = useI18n()
  const nav = useNavigate()
  const [reviews, setReviews] = useState<Review[]>([])
  const [blds, setBlds] = useState<Building[]>([])
  const [open, setOpen] = useState<string | null>(null)

  useEffect(() => { allKiezReviews().then((r) => setReviews([...r].sort((a, b) => b.created_at.localeCompare(a.created_at)))).catch(() => {}); loadBuildings().then(setBlds).catch(() => {}) }, [])

  const byKiez = useMemo(() => {
    const m: Record<string, Review[]> = {}
    for (const r of reviews) if (r.kiez_id) (m[r.kiez_id] ??= []).push(r)
    return m
  }, [reviews])

  const bezirkScores = useMemo(() => {
    const s: Record<string, number | null> = {}
    for (const b of Object.keys(BEZIRKE)) s[b] = avg(KIEZE.filter((k) => k.bezirk === b).flatMap((k) => byKiez[k.id] ?? []))
    return s
  }, [byKiez])

  return (
    <>
      <Landing reviews={reviews} onRate={() => nav('/bewerten?type=kiez')}
        onExplore={() => document.getElementById('entdecken')?.scrollIntoView({ behavior: 'smooth' })} />

      <section className="hero" id="entdecken">
        <h2>{t('tagline')}</h2>
        <p>{t('heroText')}</p>
        <AddressSearch onPick={(h) => {
          const existing = blds.find((b) => b.osm_key === h.osm_key)
          if (existing) nav(`/haus/${existing.id}`)
          else nav('/bewerten', { state: { hit: h } })
        }} />
      </section>

      <BerlinMap bezirkScores={bezirkScores} buildings={blds}
        onBezirk={(b) => { setOpen(b); document.getElementById('bz-' + b)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}
        onBuilding={(id) => nav(`/haus/${id}`)} />

      <section>
        <h2>{t('districts')}</h2>
        <div className="bezirke">
          {Object.entries(BEZIRKE).map(([bz]) => {
            const kieze = KIEZE.filter((k) => k.bezirk === bz)
            return (
              <div key={bz} id={'bz-' + bz} className={'bezirk' + (open === bz ? ' open' : '')}>
                <button className="bezirk-head" onClick={() => setOpen(open === bz ? null : bz)} aria-expanded={open === bz}>
                  <span>{bz}</span>
                  <span><Stars value={bezirkScores[bz]} /> <span className="num">{fmt(bezirkScores[bz])}</span></span>
                </button>
                {open === bz && (
                  <ul className="kieze">
                    {kieze.map((k) => {
                      const rs = byKiez[k.id] ?? []
                      return (
                        <li key={k.id}>
                          <Link to={`/kiez/${k.id}`}>{k.name}</Link>
                          <span className="muted small">{rs.length ? `${fmt(avg(rs))} ★ · ${rs.length}` : '–'}</span>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </>
  )
}
