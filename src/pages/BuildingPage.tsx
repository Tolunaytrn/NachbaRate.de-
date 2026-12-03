import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Summary } from '../components/Summary'
import { ReviewCard } from '../components/ReviewCard'
import { useI18n } from '../lib/i18n'
import { buildingById, reviewsFor } from '../lib/store'
import { BUILDING_CRITERIA, type Building, type Review } from '../lib/types'

export function BuildingPage() {
  const { id = '' } = useParams()
  const { t } = useI18n()
  const [b, setB] = useState<Building | null | undefined>(undefined)
  const [reviews, setReviews] = useState<Review[] | null>(null)
  useEffect(() => {
    buildingById(id).then(setB).catch(() => setB(null))
    reviewsFor({ building_id: id }).then(setReviews).catch(() => setReviews([]))
  }, [id])
  useEffect(() => { if (b) document.title = `${b.address} – Mieter-Erfahrungen | NachbaRate` }, [b])
  if (b === undefined) return null
  if (b === null) return <p>404</p>
  return (
    <>
      <Link to="/" className="muted small">← {t('back')}</Link>
      <h1>{b.address}</h1>
      {(b.bezirk || b.city) && <p className="muted">{[b.bezirk, b.city].filter(Boolean).join(', ')}</p>}
      {reviews && <Summary reviews={reviews} criteria={BUILDING_CRITERIA} />}
      <Link className="button" to={`/bewerten?building=${b.id}`}>{t('rateBuilding')}</Link>
      <h2>{t('reviews')}</h2>
      {reviews?.length === 0 && <p className="muted">{t('noReviews')}</p>}
      {reviews?.map((r) => <ReviewCard key={r.id} r={r} />)}
    </>
  )
}
