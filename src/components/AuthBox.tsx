import { useState } from 'react'
import { useI18n } from '../lib/i18n'
import { sendLoginLink } from '../lib/store'

export function AuthBox() {
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [err, setErr] = useState('')
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr('')
    try { await sendLoginLink(email); setSent(true) } catch (x) { setErr(String(x)) }
  }
  return (
    <div className="card">
      <p>{t('loginNeeded')}</p>
      {sent ? <p className="ok">{t('linkSent')}</p> : (
        <form onSubmit={submit} className="row">
          <input type="email" required placeholder={t('email')} value={email} onChange={(e) => setEmail(e.target.value)} />
          <button type="submit">{t('sendLink')}</button>
        </form>
      )}
      {err && <p className="error">{err}</p>}
    </div>
  )
}
