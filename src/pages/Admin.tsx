// Moderasyon paneli (Türkçe). Sadece admins tablosundaki kullanıcılar görebilir.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AuthBox } from '../components/AuthBox'
import { DEMO, decideReport, isAdmin, latestReviews, openReports, reviewById, setReviewStatus, setVerified } from '../lib/store'
import { useUser } from '../lib/useUser'
import type { Report, Review } from '../lib/types'

const REASON_TR: Record<string, string> = {
  false_fact: 'Yanlış olgu iddiası', personal_data: 'Kişisel veri', insult: 'Hakaret',
  not_tenant: 'Orada oturmamış', spam: 'Spam', other: 'Diğer',
}

export function Admin() {
  const { user, ready } = useUser()
  const [admin, setAdmin] = useState<boolean | null>(null)
  const [reports, setReports] = useState<(Report & { review: Review | null })[]>([])
  const [latest, setLatest] = useState<Review[]>([])
  const [notes, setNotes] = useState<Record<string, string>>({})

  const reload = async () => {
    const reps = await openReports()
    setReports(await Promise.all(reps.map(async (r) => ({ ...r, review: await reviewById(r.review_id) }))))
    setLatest(await latestReviews(30))
  }

  useEffect(() => { if (DEMO || user) isAdmin().then((a) => { setAdmin(a); if (a) reload() }) }, [user])

  if (!DEMO && ready && !user) return <AuthBox />
  if (admin === false) return <p>Bu sayfa sadece moderatörler içindir.</p>
  if (admin === null) return null

  const decide = async (r: Report, remove: boolean) => {
    await decideReport(r, remove, notes[r.id] ?? '')
    await reload()
  }

  return (
    <div className="admin">
      <h1>Moderasyon paneli</h1>
      <p className="muted small">
        Kural: Bildirim gelince yorumu yazan kişiden kanıt iste (kira sözleşmesi, Meldebescheinigung (ikamet belgesi), fotoğraf).
        Kanıt gelmezse veya yorum kişisel veri / hakaret içeriyorsa kaldır. Kararı iki tarafa da e-postayla gerekçesiyle bildir (DSA Madde 17).
      </p>

      <h2>Açık bildirimler ({reports.length})</h2>
      {reports.length === 0 && <p className="muted">Açık bildirim yok. 🎉</p>}
      {reports.map((r) => (
        <div key={r.id} className="card">
          <div><strong>Sebep:</strong> {REASON_TR[r.reason] ?? r.reason} · <span className="muted small">{new Date(r.created_at).toLocaleString('tr')}</span></div>
          <div><strong>Bildiren:</strong> {r.contact}</div>
          <div><strong>Açıklama:</strong> {r.details}</div>
          <blockquote>{r.review?.text ?? '(yorum bulunamadı)'}</blockquote>
          {r.review && <Link to={r.review.kiez_id ? `/kiez/${r.review.kiez_id}` : `/haus/${r.review.building_id}`}>Yorumun sayfası →</Link>}
          <textarea placeholder="Karar notu (gerekçe)" value={notes[r.id] ?? ''} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} />
          <div className="row">
            <button className="danger" onClick={() => decide(r, true)}>Yorumu kaldır</button>
            <button className="secondary" onClick={() => decide(r, false)}>Yorum kalsın</button>
          </div>
        </div>
      ))}

      <h2>Son yorumlar</h2>
      {latest.map((r) => (
        <div key={r.id} className={'card' + (r.status === 'hidden' ? ' hidden-review' : '')}>
          <div className="muted small">{r.author_name} · {new Date(r.created_at).toLocaleString('tr')} · {r.status === 'hidden' ? 'GİZLİ' : 'yayında'} {r.verified && '· ✔ doğrulanmış'}</div>
          <p>{r.text}</p>
          <div className="row">
            {r.status === 'published'
              ? <button className="danger" onClick={() => setReviewStatus(r.id, 'hidden').then(reload)}>Gizle</button>
              : <button className="secondary" onClick={() => setReviewStatus(r.id, 'published').then(reload)}>Tekrar yayınla</button>}
            <button className="secondary" onClick={() => setVerified(r.id, !r.verified).then(reload)}>{r.verified ? 'Doğrulamayı kaldır' : 'Doğrulanmış kiracı yap'}</button>
          </div>
        </div>
      ))}
    </div>
  )
}
