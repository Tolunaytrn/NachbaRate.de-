import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthBox } from '../components/AuthBox'
import { PlaceSearch } from '../components/PlaceSearch'
import { StarInput } from '../components/Stars'
import { checkText } from '../lib/filter'
import { areaLabel, resolveArea } from '../lib/areas'
import type { AddressHit } from '../lib/geocode'
import { useI18n, type Lang, type TKey } from '../lib/i18n'
import { DEMO, addReview, buildingById, upsertArea, upsertBuilding } from '../lib/store'
import { useUser } from '../lib/useUser'
import { BUILDING_CRITERIA, KIEZ_CRITERIA, type Area, type Building, type Ratings } from '../lib/types'

const YEAR = new Date().getFullYear()

const MISSING: Record<Lang, Record<string, string>> = {
  de: { target: 'Adresse bzw. Viertel auswählen', stars: 'Alle Kategorien mit Sternen bewerten', text: 'Text: mindestens 30 Zeichen', name: 'Anzeigename: mindestens 2 Zeichen', filter: 'Text enthält nicht erlaubte Angaben (siehe oben)', c1: 'Häkchen: „Ich habe selbst hier gewohnt“', c2: 'Häkchen: „Mehrfamilienhaus“', c3: 'Häkchen: Nutzungsbedingungen' },
  en: { target: 'Choose an address or neighbourhood', stars: 'Rate all categories with stars', text: 'Text: at least 30 characters', name: 'Display name: at least 2 characters', filter: 'Text contains content that is not allowed (see above)', c1: 'Tick: "I lived here myself"', c2: 'Tick: "apartment building"', c3: 'Tick: terms of use' },
  tr: { target: 'Adres veya mahalle seç', stars: 'Tüm kategorilere yıldız ver', text: 'Metin: en az 30 karakter', name: 'Görünen ad: en az 2 karakter', filter: 'Metinde izin verilmeyen bilgi var (yukarıya bak)', c1: 'Kutucuk: "Burada bizzat oturdum"', c2: 'Kutucuk: "Bu bir apartman"', c3: 'Kutucuk: Kullanım şartları' },
  pl: { target: 'Wybierz adres lub dzielnicę', stars: 'Oceń wszystkie kategorie gwiazdkami', text: 'Tekst: co najmniej 30 znaków', name: 'Nazwa: co najmniej 2 znaki', filter: 'Tekst zawiera niedozwolone dane (patrz wyżej)', c1: 'Zaznacz: „Mieszkałem/am tu”', c2: 'Zaznacz: „budynek wielorodzinny”', c3: 'Zaznacz: regulamin' },
  cs: { target: 'Vyber adresu nebo čtvrť', stars: 'Ohodnoť všechny kategorie hvězdičkami', text: 'Text: alespoň 30 znaků', name: 'Jméno: alespoň 2 znaky', filter: 'Text obsahuje nepovolené údaje (viz výše)', c1: 'Zaškrtni: „Bydlel(a) jsem tu“', c2: 'Zaškrtni: „bytový dům“', c3: 'Zaškrtni: podmínky užívání' },
}

export function WritePage() {
  const { t, lang } = useI18n()
  const nav = useNavigate()
  const loc = useLocation()
  const [params] = useSearchParams()
  const { user, ready } = useUser()
  const navState = loc.state as { hit?: AddressHit; area?: Area } | null

  const [mode, setMode] = useState<'kiez' | 'building'>(params.get('kiez') || params.get('type') === 'kiez' || navState?.area ? 'kiez' : 'building')
  const [area, setArea] = useState<Area | null>(navState?.area ?? null)
  const [building, setBuilding] = useState<Building | null>(null)
  const [hit, setHit] = useState<AddressHit | null>(navState?.hit ?? null)

  useEffect(() => {
    const b = params.get('building'); if (b) buildingById(b).then(setBuilding)
    const k = params.get('kiez'); if (k && !area) resolveArea(k).then(setArea)
  }, [params])

  const criteria = mode === 'kiez' ? KIEZ_CRITERIA : BUILDING_CRITERIA
  const [ratings, setRatings] = useState<Ratings>({})
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [ret, setRet] = useState<boolean | null>(null)
  const [c1, setC1] = useState(false)
  const [c2, setC2] = useState(false)
  const [c3, setC3] = useState(false)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [tried, setTried] = useState(false)

  const problems = checkText(text + ' ' + name)
  const allRated = criteria.every((c) => ratings[c])
  const address = building?.address ?? hit?.address
  const targetOk = mode === 'kiez' ? !!area : !!address
  const missing = [
    !targetOk && 'target', !allRated && 'stars', text.trim().length < 30 && 'text', name.trim().length < 2 && 'name',
    problems.length > 0 && 'filter', !c1 && 'c1', mode === 'building' && !c2 && 'c2', !c3 && 'c3',
  ].filter(Boolean) as string[]

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (missing.length) return
    setBusy(true); setErr('')
    try {
      let bId: string | null = null
      if (mode === 'kiez') await upsertArea(area!)
      else {
        const b = building ?? await upsertBuilding({
          osm_key: hit!.osm_key, address: hit!.address, lat: hit!.lat, lon: hit!.lon, bezirk: hit!.bezirk,
          city: hit!.city, country: hit!.country, area_id: hit!.area?.id ?? null,
        })
        bId = b.id
      }
      await addReview({
        target_type: mode, kiez_id: mode === 'kiez' ? area!.id : null, building_id: bId,
        author_name: name.trim(), ratings, text: text.trim(),
        lived_from: from ? Number(from) : null, lived_to: to ? Number(to) : null, would_return: ret,
      })
      if (mode === 'kiez') nav(`/kiez/${area!.id}`, { replace: true, state: { area } })
      else nav(`/haus/${bId}`, { replace: true })
    } catch (x) {
      const msg = String(x)
      setErr(msg.includes('duplicate') ? 'Du hast hier schon eine Bewertung geschrieben.' : msg)
    } finally { setBusy(false) }
  }

  if (!DEMO && ready && !user) return (<><h1>{t('writeReview')}</h1><AuthBox /></>)

  return (
    <form onSubmit={submit} className="write">
      <h1>{t('writeReview')}</h1>
      <div className="tabs">
        <button type="button" className={mode === 'building' ? 'active' : ''} onClick={() => { setMode('building'); setRatings({}) }}>{t('rateNewBuilding')}</button>
        <button type="button" className={mode === 'kiez' ? 'active' : ''} onClick={() => { setMode('kiez'); setRatings({}) }}>{t('rateNewArea')}</button>
      </div>

      {mode === 'kiez' ? (
        area
          ? <p className="card"><strong>{areaLabel(area)}</strong> <button type="button" className="link" onClick={() => setArea(null)}>✕</button></p>
          : <PlaceSearch mode="area" onPick={(h) => { if (h.kind === 'area') setArea(h.area) }} />
      ) : address ? (
        <p className="card"><strong>{address}</strong> {!building && <button type="button" className="link" onClick={() => setHit(null)}>✕</button>}</p>
      ) : (
        <PlaceSearch mode="house" onPick={(h) => { if (h.kind === 'house') setHit(h) }} />
      )}

      <fieldset>
        {criteria.map((c) => (
          <StarInput key={c} label={t(('c_' + c) as TKey)} value={ratings[c] ?? 0} onChange={(v) => setRatings({ ...ratings, [c]: v })} />
        ))}
      </fieldset>

      <label>{t('yourText')}
        <textarea maxLength={3000} rows={7} value={text} onChange={(e) => setText(e.target.value)} />
        <span className="muted small">{t('textHint')}</span>
      </label>
      {problems.map((p) => <p key={p} className="error">⚠ {t(('f_' + p) as TKey)}</p>)}

      <div className="row">
        <label>{t('from')}<input type="number" min={1950} max={YEAR} value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label>{t('to')}<input type="number" min={1950} max={YEAR} value={to} onChange={(e) => setTo(e.target.value)} /></label>
      </div>

      <div className="row">
        <span>{t('returnQ')}</span>
        <label className="inline"><input type="radio" checked={ret === true} onChange={() => setRet(true)} /> {t('yes')}</label>
        <label className="inline"><input type="radio" checked={ret === false} onChange={() => setRet(false)} /> {t('no')}</label>
      </div>

      <label>{t('pseudonym')}<input maxLength={40} value={name} onChange={(e) => setName(e.target.value)} /></label>

      <label className="inline"><input type="checkbox" checked={c1} onChange={(e) => setC1(e.target.checked)} /> {t('confirmTenant')}</label>
      {mode === 'building' && <label className="inline"><input type="checkbox" checked={c2} onChange={(e) => setC2(e.target.checked)} /> {t('confirmMulti')}</label>}
      <label className="inline"><input type="checkbox" checked={c3} onChange={(e) => setC3(e.target.checked)} /> <span>{t('confirmTerms')} (<Link to="/nutzungsbedingungen" target="_blank">{t('terms')}</Link>)</span></label>

      {tried && missing.length > 0 && (
        <ul className="error">{missing.map((m) => <li key={m}>{MISSING[lang][m]}</li>)}</ul>
      )}
      {err && <p className="error">⚠ {err}</p>}
      <button type="submit" disabled={busy}>{busy ? '…' : t('submit')}</button>
    </form>
  )
}
