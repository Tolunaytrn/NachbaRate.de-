import { useState } from 'react'
import { useI18n, type TKey } from '../lib/i18n'
import { addReport } from '../lib/store'

const REASONS = ['false_fact', 'personal_data', 'insult', 'not_tenant', 'spam', 'other']

export function ReportDialog({ reviewId, onClose }: { reviewId: string; onClose: () => void }) {
  const { t } = useI18n()
  const [reason, setReason] = useState('false_fact')
  const [details, setDetails] = useState('')
  const [contact, setContact] = useState('')
  const [rname, setRname] = useState('')
  const [faith, setFaith] = useState(false)
  const [done, setDone] = useState(false)
  const [err, setErr] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    try { await addReport({ review_id: reviewId, reason, details, contact, reporter_name: rname, good_faith: faith }); setDone(true) } catch (x) { setErr(String(x)) }
  }

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <h3>{t('reportTitle')}</h3>
        {done ? (<><p>{t('reportThanks')}</p><button onClick={onClose}>OK</button></>) : (
          <form onSubmit={submit}>
            <p className="muted small">{t('reportIntro')}</p>
            <label>{t('reason')}
              <select value={reason} onChange={(e) => setReason(e.target.value)}>
                {REASONS.map((r) => <option key={r} value={r}>{t(('r_' + r) as TKey)}</option>)}
              </select>
            </label>
            <label>{t('details')}
              <textarea required minLength={10} maxLength={3000} value={details} onChange={(e) => setDetails(e.target.value)} />
            </label>
            <label>{t('reporterName')}
              <input required maxLength={120} value={rname} onChange={(e) => setRname(e.target.value)} />
            </label>
            <label>{t('contact')}
              <input type="email" required value={contact} onChange={(e) => setContact(e.target.value)} />
            </label>
            <label className="inline"><input type="checkbox" required checked={faith} onChange={(e) => setFaith(e.target.checked)} /> {t('goodFaith')}</label>
            {err && <p className="error">{err}</p>}
            <div className="row"><button type="button" className="secondary" onClick={onClose}>{t('back')}</button><button type="submit">{t('sendReport')}</button></div>
          </form>
        )}
      </div>
    </div>
  )
}
