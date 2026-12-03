import { useState } from 'react'
import { useI18n, type TKey } from '../lib/i18n'
import type { Review } from '../lib/types'
import { Stars } from './Stars'
import { ReportDialog } from './ReportDialog'

export function ReviewCard({ r }: { r: Review }) {
  const { t, lang } = useI18n()
  const [reporting, setReporting] = useState(false)
  const vals = Object.values(r.ratings)
  const mean = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null
  return (
    <article className="review">
      <header>
        <strong>{r.author_name}</strong>
        {r.verified && <span className="badge">✔ {t('verified')}</span>}
        <Stars value={mean} />
        <span className="muted small">{new Date(r.created_at).toLocaleDateString(lang)}</span>
      </header>
      {(r.lived_from || r.lived_to) && (
        <div className="muted small">{t('livedHere')}: {r.lived_from ?? '?'}–{r.lived_to ?? '?'}</div>
      )}
      <p className="review-text">{r.text}</p>
      <div className="chips">
        {Object.entries(r.ratings).map(([k, v]) => (
          <span key={k} className="chip">{t(('c_' + k) as TKey)} {v}/5</span>
        ))}
        {r.would_return != null && <span className="chip">{r.would_return ? '👍 ' + t('wouldReturn') : '👎 ' + t('wouldNotReturn')}</span>}
      </div>
      {r.reply && (
        <div className="reply"><strong>{t('replyFrom')}:</strong> {r.reply}</div>
      )}
      <button className="link small" onClick={() => setReporting(true)}>⚑ {t('report')}</button>
      {reporting && <ReportDialog reviewId={r.id} onClose={() => setReporting(false)} />}
    </article>
  )
}
