import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Summary } from '../components/Summary'
import { ReviewCard } from '../components/ReviewCard'
import { kiezById } from '../data/berlin'
import { useI18n } from '../lib/i18n'
import { reviewsFor } from '../lib/store'
import { KIEZ_CRITERIA, type Review } from '../lib/types'

export function KiezPage() {
  const { id = '' } = useParams()
  const { t } = useI18n()
  const kiez = kiezById(id)
  const [reviews, setReviews] = useState<Review[] | null>(null)
  useEffect(() => { reviewsFor({ kiez_id: id }).then(setReviews).catch(() => setReviews([])) }, [id])
  useEffect(() => { if (kiez) document.title = `${kiez.name} (${kiez.bezirk}) – Erfahrungen & Bewertungen | NachbaRate` }, [kiez])
  if (!kiez) return <p>404</p>
  return (
    <>
      <Link to="/" className="muted small">← {t('back')}</Link>
      <h1>{kiez.name} <span className="muted">· {kiez.bezirk}</span></h1>
      {reviews && <Summary reviews={reviews} criteria={KIEZ_CRITERIA} />}
      <Link className="button" to={`/bewerten?kiez=${kiez.id}`}>{t('rateKiez')}</Link>
      <h2>{t('reviews')}</h2>
      {reviews?.length === 0 && <p className="muted">{t('noReviews')}</p>}
      {reviews?.map((r) => <ReviewCard key={r.id} r={r} />)}
    </>
  )
}
