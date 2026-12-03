import { useEffect } from 'react'
import { HashRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { I18nProvider, LANGS, useI18n, type Lang } from './lib/i18n'
import { DEMO, signOut } from './lib/store'
import { useUser } from './lib/useUser'
import { Home } from './pages/Home'
import { KiezPage } from './pages/KiezPage'
import { BuildingPage } from './pages/BuildingPage'
import { WritePage } from './pages/WritePage'
import { Admin } from './pages/Admin'
import { Account } from './pages/Account'
import { Datenschutz, Impressum, Nutzungsbedingungen, SoFunktioniert } from './pages/Legal'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function Shell() {
  const { t, lang, setLang } = useI18n()
  const { user } = useUser()
  return (
    <>
      {DEMO && <div className="demo-banner">{t('demo')}</div>}
      <header className="top">
        <Link to="/" className="logo">
          <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#11402f" /><path d="M8 15.5 16 9l8 6.5V24h-5v-5h-6v5H8z" fill="#ffd21f" /></svg>
          <span>Nachba<b>Rate</b></span>
        </Link>
        <nav>
          <Link to="/bewerten" className="button small">{t('writeReview')}</Link>
          <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} aria-label="Sprache">
            {LANGS.map((l) => <option key={l} value={l}>{l.toUpperCase()}</option>)}
          </select>
          {user && <Link to="/konto" className="muted small header-account">{t('account')}</Link>}
          {user && <button className="link small" onClick={() => signOut()}>{t('logout')}</button>}
        </nav>
      </header>
      <ScrollTop />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/kiez/:id" element={<KiezPage />} />
          <Route path="/haus/:id" element={<BuildingPage />} />
          <Route path="/bewerten" element={<WritePage />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/konto" element={<Account />} />
          <Route path="/impressum" element={<Impressum />} />
          <Route path="/datenschutz" element={<Datenschutz />} />
          <Route path="/nutzungsbedingungen" element={<Nutzungsbedingungen />} />
          <Route path="/so-funktionierts" element={<SoFunktioniert />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer>
        <nav>
          <Link to="/impressum">{t('impressum')}</Link>
          <Link to="/datenschutz">{t('privacy')}</Link>
          <Link to="/nutzungsbedingungen">{t('terms')}</Link>
          <Link to="/so-funktionierts">{t('howReviews')}</Link>
        </nav>
        <p className="muted small">{t('mapData')}</p>
      </footer>
    </>
  )
}

export default function App() {
  return (
    <I18nProvider>
      <HashRouter><Shell /></HashRouter>
    </I18nProvider>
  )
}
