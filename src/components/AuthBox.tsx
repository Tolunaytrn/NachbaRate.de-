import { useState } from 'react'
import { useI18n } from '../lib/i18n'
import { signInWithPassword, signUpWithPassword } from '../lib/store'

const TXT = {
  de: { intro: 'Zum Schreiben brauchst du ein Konto. Deine E-Mail wird nie angezeigt.', login: 'Anmelden', signup: 'Konto erstellen', email: 'E-Mail-Adresse', pw: 'Passwort (mind. 6 Zeichen)', confirm: 'Bitte bestätige deine E-Mail über den Link, den wir dir geschickt haben.', wrong: 'E-Mail oder Passwort ist falsch.', exists: 'Dieses Konto gibt es schon – bitte anmelden.' },
  en: { intro: 'You need an account to write. Your e-mail is never shown.', login: 'Log in', signup: 'Create account', email: 'E-mail address', pw: 'Password (min. 6 characters)', confirm: 'Please confirm your e-mail via the link we sent you.', wrong: 'Wrong e-mail or password.', exists: 'This account already exists – please log in.' },
  tr: { intro: 'Yorum yazmak için hesap gerekir. E-postan asla gösterilmez.', login: 'Giriş yap', signup: 'Hesap oluştur', email: 'E-posta adresi', pw: 'Şifre (en az 6 karakter)', confirm: 'Lütfen sana gönderdiğimiz linkle e-postanı doğrula.', wrong: 'E-posta veya şifre yanlış.', exists: 'Bu hesap zaten var, lütfen giriş yap.' },
}

export function AuthBox() {
  const { lang } = useI18n()
  const x = TXT[lang]
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); setMsg(''); setBusy(true)
    try {
      if (mode === 'login') await signInWithPassword(email, pw)
      else if ((await signUpWithPassword(email, pw)) === 'confirm_email') setMsg(x.confirm)
    } catch (ex) {
      const m = String(ex)
      setErr(/invalid login/i.test(m) ? x.wrong : /already registered|already exists/i.test(m) ? x.exists : m)
    } finally { setBusy(false) }
  }

  return (
    <div className="card">
      <p>{x.intro}</p>
      <div className="tabs">
        <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>{x.login}</button>
        <button type="button" className={mode === 'signup' ? 'active' : ''} onClick={() => setMode('signup')}>{x.signup}</button>
      </div>
      <form onSubmit={submit}>
        <label>{x.email}<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>{x.pw}<input type="password" required minLength={6} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={pw} onChange={(e) => setPw(e.target.value)} /></label>
        <button type="submit" disabled={busy}>{mode === 'login' ? x.login : x.signup}</button>
      </form>
      {msg && <p className="ok">{msg}</p>}
      {err && <p className="error">{err}</p>}
    </div>
  )
}
