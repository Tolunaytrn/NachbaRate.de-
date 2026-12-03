import { Link } from 'react-router-dom'
import { useI18n, type TKey } from '../lib/i18n'
import { avg, avgBy, type Review } from '../lib/types'
import { Stars, fmt } from './Stars'

export function Summary({ reviews, criteria }: { reviews: Review[]; criteria: readonly string[] }) {
  const { t } = useI18n()
  const total = avg(reviews)
  const ret = reviews.filter((r) => r.would_return != null)
  const retPct = ret.length ? Math.round((100 * ret.filter((r) => r.would_return).length) / ret.length) : null
  return (
    <div className="summary">
      <div className="summary-total">
        <div className="big">{fmt(total)}</div>
        <Stars value={total} size={20} />
        <div className="muted">{reviews.length} {t('reviews')}</div>
        {retPct != null && <div className="muted">{retPct}% {t('wouldReturn').toLowerCase()}</div>}
        <Link to="/so-funktionierts" className="small">{t('transparency')}</Link>
      </div>
      <div className="summary-bars">
        {criteria.map((c) => {
          const v = avgBy(reviews, c)
          return (
            <div key={c} className="bar-row">
              <span>{t(('c_' + c) as TKey)}</span>
              <span className="bar"><span style={{ width: `${((v ?? 0) / 5) * 100}%` }} /></span>
              <span className="num">{fmt(v)}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
