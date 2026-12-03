import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Summary } from '../components/Summary'
import { ReviewCard } from '../components/ReviewCard'
import { useI18n } from '../lib/i18n'
import { areaLabel, resolveArea } from '../lib/areas'
import { countryName } from '../lib/geocode'
import { reviewsFor } from '../lib/store'
import { KIEZ_CRITERIA, type Area, type Review } from '../lib/types'

export function KiezPage() {
  const { id = '' } = useParams()
  const { t } = useI18n()
  const loc = useLocation()
  const fromNav = (loc.state as { area?: Area } | null)?.area
  const [area, setArea] = useState<Area | null | undefined>(fromNav?.id === id ? fromNav : undefined)
  const [reviews, setReviews] = useState<Review[] | null>(null)

  useEffect(() => {
    if (!area || area.id !== id) resolveArea(id).then((a) => setArea(a ?? (fromNav?.id === id ? fromNav : null)))
    reviewsFor({ kiez_id: id }).then(setReviews).catch(() => setReviews([]))
  }, [id])
  useEffect(() => { if (area) document.title = `${areaLabel(area)} – Erfahrungen & Bewertungen | NachbaRate` }, [area])

  if (area === undefined) return null
  if (area === null) return <p>404</p>
  return (
    <>
      <Link to="/" className="muted small">← {t('back')}</Link>
      <h1>{area.name} <span className="muted">· {area.name === area.city ? countryName(area.country) : `${area.city}, ${countryName(area.country)}`}</span></h1>
      {reviews && <Summary reviews={reviews} criteria={KIEZ_CRITERIA} />}
      <Link className="button" to={`/bewerten?kiez=${area.id}`} state={{ area }}>{t('rateKiez')}</Link>
      <h2>{t('reviews')}</h2>
      {reviews?.length === 0 && <p className="muted">{t('noReviews')}</p>}
      {reviews?.map((r) => <ReviewCard key={r.id} r={r} />)}
    </>
  )
}
