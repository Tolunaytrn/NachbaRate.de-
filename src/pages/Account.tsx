// "Mein Konto": the user's own reviews with moderation status and reason (DSA Art. 17),
// data export (GDPR Art. 15/20), deleting reviews and the whole account (GDPR Art. 17).
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthBox } from '../components/AuthBox'
import { useI18n } from '../lib/i18n'
import { DEMO, deleteMyAccount, deleteMyReview, myReviews } from '../lib/store'
import { useUser } from '../lib/useUser'
import type { Review } from '../lib/types'

export function Account() {
  const { t, lang } = useI18n()
  const nav = useNavigate()
  const { user, ready } = useUser()
  const [list, setList] = useState<Review[] | null>(null)
  const [err, setErr] = useState('')

  const load = () => myReviews().then(setList).catch((x) => setErr(String(x)))
  useEffect(() => { if (DEMO || user) load() }, [user])

  if (!DEMO && ready && !user) return (<><h1>{t('account')}</h1><AuthBox /></>)

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ account: { email: user?.email ?? null, created_at: user?.created_at ?? null }, reviews: list ?? [] }, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob); a.download = 'nachbarate-daten.json'; a.click()
    URL.revokeObjectURL(a.href)
  }

  const removeAccount = async () => {
    if (!confirm(t('confirmDeleteAccount'))) return
    try { await deleteMyAccount(); alert(t('accountDeleted')); nav('/') } catch (x) { setErr(String(x)) }
  }

  return (
    <div className="account">
      <h1>{t('account')}</h1>
      {user?.email && <p className="muted">{user.email}</p>}
      {err && <p className="error">{err}</p>}

      <h2>{t('myReviews')}</h2>
      {list?.length === 0 && <p className="muted">{t('noReviews')}</p>}
      {list?.map((r) => (
        <div key={r.id} className={'card' + (r.status === 'hidden' ? ' hidden-review' : '')}>
          <div className="row small">
            <span className={'status ' + r.status}>{r.status === 'published' ? t('statusPublished') : t('statusHidden')}</span>
            <span className="muted">{new Date(r.created_at).toLocaleDateString(lang)}</span>
            <Link to={r.kiez_id ? `/kiez/${r.kiez_id}` : `/haus/${r.building_id}`}>{t('open')}</Link>
          </div>
          <p>{r.text}</p>
          {r.moderation_note && (
            <div className="reply"><strong>{t('moderationReason')}:</strong> {r.moderation_note}<br /><span className="muted small">{t('appealHint')}</span></div>
          )}
          <button className="secondary small" onClick={async () => { if (confirm(t('confirmDelete'))) { await deleteMyReview(r.id); load() } }}>{t('deleteReview')}</button>
        </div>
      ))}

      <h2>DSGVO</h2>
      <div className="row">
        <button className="secondary" onClick={exportData}>{t('exportData')}</button>
        <button className="danger" onClick={removeAccount}>{t('deleteAccount')}</button>
      </div>
    </div>
  )
}
