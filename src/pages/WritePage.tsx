import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AddressSearch } from '../components/AddressSearch'
import { AuthBox } from '../components/AuthBox'
import { StarInput } from '../components/Stars'
import { KIEZE, kiezById } from '../data/berlin'
import { checkText } from '../lib/filter'
import type { AddressHit } from '../lib/geocode'
import { useI18n, type TKey } from '../lib/i18n'
import { DEMO, addReview, buildingById, upsertBuilding } from '../lib/store'
import { useUser } from '../lib/useUser'
import { BUILDING_CRITERIA, KIEZ_CRITERIA, type Building, type Ratings } from '../lib/types'

const YEAR = new Date().getFullYear()

export function WritePage() {
  const { t } = useI18n()
  const nav = useNavigate()
  const loc = useLocation()
  const [params] = useSearchParams()
  const { user, ready } = useUser()

  const [kiezId, setKiezId] = useState(params.get('kiez') ?? '')
  const [building, setBuilding] = useState<Building | null>(null)
  const [hit, setHit] = useState<AddressHit | null>((loc.state as { hit?: AddressHit } | null)?.hit ?? null)
  const mode: 'kiez' | 'building' = kiezId ? 'kiez' : (building || hit || params.get('building')) ? 'building' : params.get('type') === 'kiez' ? 'kiez' : 'building'

  useEffect(() => {
    const b = params.get('building')
    if (b) buildingById(b).then(setBuilding)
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

  const problems = checkText(text + ' ' + name)
  const allRated = criteria.every((c) => ratings[c])
  const address = building?.address ?? hit?.address
  const targetOk = mode === 'kiez' ? !!kiezById(kiezId) : !!address
  const canSubmit = targetOk && allRated && text.trim().length >= 30 && name.trim().length >= 2 && problems.length === 0 && c1 && c3 && (mode === 'kiez' || c2)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    setBusy(true); setErr('')
    try {
      let bId: string | null = null
      if (mode === 'building') {
        const b = building ?? await upsertBuilding({ osm_key: hit!.osm_key, address: hit!.address, lat: hit!.lat, lon: hit!.lon, bezirk: hit!.bezirk })
        bId = b.id
      }
      await addReview({
        target_type: mode, kiez_id: mode === 'kiez' ? kiezId : null, building_id: bId,
        author_name: name.trim(), ratings, text: text.trim(),
        lived_from: from ? Number(from) : null, lived_to: to ? Number(to) : null, would_return: ret,
      })
      nav(mode === 'kiez' ? `/kiez/${kiezId}` : `/haus/${bId}`, { replace: true })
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
        <button type="button" className={mode === 'building' ? 'active' : ''} onClick={() => { setKiezId(''); nav('/bewerten?type=building', { replace: true }) }}>🏢 {t('rateNewBuilding')}</button>
        <button type="button" className={mode === 'kiez' ? 'active' : ''} onClick={() => { setBuilding(null); setHit(null); setKiezId(KIEZE[0].id) }}>🏘️ {t('rateKiez')}</button>
      </div>

      {mode === 'kiez' ? (
        <label>Kiez
          <select value={kiezId} onChange={(e) => setKiezId(e.target.value)}>
            {KIEZE.map((k) => <option key={k.id} value={k.id}>{k.name} ({k.bezirk})</option>)}
          </select>
        </label>
      ) : address ? (
        <p className="card">🏢 <strong>{address}</strong> {!building && <button type="button" className="link" onClick={() => setHit(null)}>✕</button>}</p>
      ) : (
        <AddressSearch onPick={setHit} />
      )}

      <fieldset>
        {criteria.map((c) => (
          <StarInput key={c} label={t(('c_' + c) as TKey)} value={ratings[c] ?? 0} onChange={(v) => setRatings({ ...ratings, [c]: v })} />
        ))}
      </fieldset>

      <label>{t('yourText')}
        <textarea required minLength={30} maxLength={3000} rows={7} value={text} onChange={(e) => setText(e.target.value)} />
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

      <label>{t('pseudonym')}<input required minLength={2} maxLength={40} value={name} onChange={(e) => setName(e.target.value)} /></label>

      <label className="inline"><input type="checkbox" checked={c1} onChange={(e) => setC1(e.target.checked)} /> {t('confirmTenant')}</label>
      {mode === 'building' && <label className="inline"><input type="checkbox" checked={c2} onChange={(e) => setC2(e.target.checked)} /> {t('confirmMulti')}</label>}
      <label className="inline"><input type="checkbox" checked={c3} onChange={(e) => setC3(e.target.checked)} /> <span>{t('confirmTerms')} (<Link to="/nutzungsbedingungen" target="_blank">{t('terms')}</Link>)</span></label>

      {!allRated && <p className="muted small">{t('rateAll')}</p>}
      {err && <p className="error">{err}</p>}
      <button type="submit" disabled={!canSubmit || busy}>{t('submit')}</button>
    </form>
  )
}
