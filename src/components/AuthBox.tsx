import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../lib/i18n'
import { signInWithPassword, signUpWithPassword } from '../lib/store'

const TXT = {
  de: { intro: 'Zum Schreiben brauchst du ein Konto. Deine E-Mail wird nie angezeigt.', login: 'Anmelden', signup: 'Konto erstellen', email: 'E-Mail-Adresse', pw: 'Passwort (mind. 6 Zeichen)', confirm: 'Bitte bestätige deine E-Mail über den Link, den wir dir geschickt haben.', wrong: 'E-Mail oder Passwort ist falsch.', exists: 'Dieses Konto gibt es schon – bitte anmelden.', age: 'Ich bin mindestens 16 Jahre alt.', terms: 'Ich akzeptiere die Nutzungsbedingungen und die Datenschutzerklärung.' },
  en: { intro: 'You need an account to write. Your e-mail is never shown.', login: 'Log in', signup: 'Create account', email: 'E-mail address', pw: 'Password (min. 6 characters)', confirm: 'Please confirm your e-mail via the link we sent you.', wrong: 'Wrong e-mail or password.', exists: 'This account already exists – please log in.', age: 'I am at least 16 years old.', terms: 'I accept the terms of use and the privacy policy.' },
  pl: { intro: 'Aby pisać, potrzebujesz konta. Twój e-mail nigdy nie jest pokazywany.', login: 'Zaloguj', signup: 'Utwórz konto', email: 'Adres e-mail', pw: 'Hasło (min. 6 znaków)', confirm: 'Potwierdź swój e-mail linkiem, który wysłaliśmy.', wrong: 'Błędny e-mail lub hasło.', exists: 'To konto już istnieje – zaloguj się.', age: 'Mam co najmniej 16 lat.', terms: 'Akceptuję regulamin i politykę prywatności.' },
  cs: { intro: 'K psaní potřebuješ účet. Tvůj e-mail se nikdy nezobrazí.', login: 'Přihlásit', signup: 'Vytvořit účet', email: 'E-mailová adresa', pw: 'Heslo (min. 6 znaků)', confirm: 'Potvrď prosím svůj e-mail odkazem, který jsme poslali.', wrong: 'Špatný e-mail nebo heslo.', exists: 'Tento účet už existuje – přihlas se.', age: 'Je mi alespoň 16 let.', terms: 'Souhlasím s podmínkami užívání a zásadami ochrany údajů.' },
  tr: { intro: 'Yorum yazmak için hesap gerekir. E-postan asla gösterilmez.', login: 'Giriş yap', signup: 'Hesap oluştur', email: 'E-posta adresi', pw: 'Şifre (en az 6 karakter)', confirm: 'Lütfen sana gönderdiğimiz linkle e-postanı doğrula.', wrong: 'E-posta veya şifre yanlış.', exists: 'Bu hesap zaten var, lütfen giriş yap.', age: 'En az 16 yaşındayım.', terms: 'Kullanım şartlarını ve gizlilik politikasını kabul ediyorum.' },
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
  const [age, setAge] = useState(false)
  const [terms, setTerms] = useState(false)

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
        {mode === 'signup' && (<>
          <label className="inline"><input type="checkbox" required checked={age} onChange={(e) => setAge(e.target.checked)} /> {x.age}</label>
          <label className="inline"><input type="checkbox" required checked={terms} onChange={(e) => setTerms(e.target.checked)} />
            <span>{x.terms} (<Link to="/nutzungsbedingungen" target="_blank">AGB</Link> · <Link to="/datenschutz" target="_blank">DSGVO</Link>)</span></label>
        </>)}
        <button type="submit" disabled={busy}>{mode === 'login' ? x.login : x.signup}</button>
      </form>
      {msg && <p className="ok">{msg}</p>}
      {err && <p className="error">{err}</p>}
    </div>
  )
}
