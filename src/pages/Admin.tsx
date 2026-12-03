// Moderasyon paneli (Türkçe). Sadece admins tablosundaki kullanıcılar görebilir.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AuthBox } from '../components/AuthBox'
import { DEMO, decideReport, isAdmin, latestReviews, moderateReview, openReports, reviewById, setReply, setVerified } from '../lib/store'
import { useUser } from '../lib/useUser'
import type { Report, Review } from '../lib/types'

// Pre-filled German e-mail to the person who sent the notice (DSA Art. 16(5): inform about the decision).
function decisionMail(r: Report, removed: boolean, note: string) {
  const subject = 'Ihre Meldung bei NachbaRate'
  const body = `Guten Tag ${r.reporter_name ?? ''},\n\nvielen Dank für Ihre Meldung vom ${new Date(r.created_at).toLocaleDateString('de')}.\n\n` +
    (removed ? 'Wir haben die gemeldete Bewertung geprüft und entfernt.' : 'Wir haben die gemeldete Bewertung geprüft und sie nach unserer Einschätzung nicht entfernt.') +
    `\n\nBegründung: ${note || '-'}\n\nDie Entscheidung wurde von einem Menschen getroffen, nicht automatisiert. Sie können innerhalb von 6 Monaten per Antwort auf diese E-Mail widersprechen.\n\nMit freundlichen Grüßen\nNachbaRate`
  return `mailto:${encodeURIComponent(r.contact)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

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
  const [replies, setReplies] = useState<Record<string, string>>({})
  const [done, setDone] = useState<{ r: Report; removed: boolean; note: string }[]>([])

  const reload = async () => {
    const reps = await openReports()
    setReports(await Promise.all(reps.map(async (r) => ({ ...r, review: await reviewById(r.review_id) }))))
    setLatest(await latestReviews(30))
  }

  const [err, setErr] = useState('')

  useEffect(() => {
    if (!DEMO && !user) return
    isAdmin().then((a) => { setAdmin(a); if (a) reload().catch((x) => setErr(String(x))) }).catch((x) => setErr(String(x)))
  }, [user])

  if (!ready && !DEMO) return <p>Yükleniyor…</p>
  if (!DEMO && !user) return (<><h1>Moderasyon paneli</h1><p>Önce giriş yapın:</p><AuthBox /></>)
  if (err) return <p className="error">Hata: {err}</p>
  if (admin === null) return <p>Yetki kontrol ediliyor…</p>
  if (admin === false) return (
    <div>
      <h1>Moderasyon paneli</h1>
      <p>Bu hesap moderatör değil: <strong>{user?.email}</strong></p>
      <p className="muted small">Supabase SQL Editor'da bu e-posta ile admins tablosuna ekleme yapın, sonra sayfayı yenileyin.</p>
    </div>
  )

  const decide = async (r: Report, remove: boolean) => {
    const note = notes[r.id] ?? ''
    await decideReport(r, remove, note)
    setDone((d) => [...d, { r, removed: remove, note }])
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
          <div><strong>Bildiren:</strong> {r.reporter_name ?? '-'} · {r.contact} {r.good_faith ? '· iyi niyet beyanı ✔' : ''}</div>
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

      {done.length > 0 && (<>
        <h2>Bildirene karar e-postası gönder</h2>
        <p className="muted small">DSA gereği bildiren kişiye kararı bildirmelisiniz. Butona basınca e-posta programınız hazır Almanca metinle açılır, sadece "Gönder" deyin.</p>
        {done.map(({ r, removed, note }) => (
          <div key={r.id} className="row card"><span>{r.contact} – {removed ? 'kaldırıldı' : 'kaldı'}</span><a className="button small" href={decisionMail(r, removed, note)}>E-postayı aç</a></div>
        ))}
      </>)}

      <h2>Son yorumlar</h2>
      {latest.map((r) => (
        <div key={r.id} className={'card' + (r.status === 'hidden' ? ' hidden-review' : '')}>
          <div className="muted small">{r.author_name} · {new Date(r.created_at).toLocaleString('tr')} · {r.status === 'hidden' ? 'GİZLİ' : 'yayında'} {r.verified && '· ✔ doğrulanmış'}</div>
          <p>{r.text}</p>
          {r.reply && <div className="reply"><strong>Yönetim cevabı:</strong> {r.reply}</div>}
          <textarea placeholder="Hausverwaltung'un cevabı (e-postayla geldiyse buraya yapıştırın, yorumun altında görünür)" value={replies[r.id] ?? ''} onChange={(e) => setReplies({ ...replies, [r.id]: e.target.value })} />
          <div className="row">
            <button className="secondary" onClick={() => setReply(r.id, replies[r.id] ?? '').then(reload)}>Cevabı kaydet</button>
            {r.status === 'published'
              ? <button className="danger" onClick={() => { const n = prompt('Gizleme gerekçesi (yazan kişi görecek, Almanca yazın):'); if (n !== null) moderateReview(r.id, 'hidden', n).then(reload) }}>Gizle</button>
              : <button className="secondary" onClick={() => moderateReview(r.id, 'published', '').then(reload)}>Tekrar yayınla</button>}
            <button className="secondary" onClick={() => setVerified(r.id, !r.verified).then(reload)}>{r.verified ? 'Doğrulamayı kaldır' : 'Doğrulanmış kiracı yap'}</button>
          </div>
        </div>
      ))}
    </div>
  )
}
