import { useI18n, type Lang } from '../lib/i18n'
import type { Review } from '../lib/types'
import { kiezById } from '../data/berlin'
import { Stars } from './Stars'

// Shown in the phone while there are fewer than 4 real reviews. Clearly labelled as examples
// (presenting invented reviews as genuine would be misleading, § 5 UWG).
const EXAMPLES = [
  { kiez: 'Neukölln', stars: 4, text: 'Abends belebt, aber in den Seitenstraßen erstaunlich ruhig. Das Tempelhofer Feld ist direkt um die Ecke.' },
  { kiez: 'Prenzlauer Berg', stars: 4.5, text: 'Sehr sauber, viele Spielplätze, super für Familien. Die Mieten sind leider hoch.' },
  { kiez: 'Wedding', stars: 3.5, text: 'Gute Anbindung mit U6 und S-Bahn. Rund um den Leopoldplatz nachts etwas unruhig.' },
  { kiez: 'Friedrichshain · Altbau', stars: 2.5, text: 'Schöne Wohnungen, aber die Heizung fiel jeden Winter mehrmals aus. Die Hausverwaltung reagiert langsam.' },
  { kiez: 'Köpenick', stars: 4.5, text: 'Viel Wasser und Wald, sehr ruhig. Bis Mitte braucht man aber eine Weile.' },
  { kiez: 'Kreuzberg', stars: 3.5, text: 'Toller Kiez mit vielen Cafés, am Wochenende aber laut. Hinterhaus ist deutlich ruhiger als Vorderhaus.' },
]

const TXT: Record<Lang, { h1: string; sub: string; cta1: string; cta2: string; examples: string; live: string; left: [string, string][]; right: [string, string][] }> = {
  de: {
    h1: 'Erst lesen, dann einziehen.',
    sub: 'Ehrliche Erfahrungen von Mieter:innen zu Berliner Kiezen und Wohnhäusern – kostenlos und unabhängig.',
    cta1: 'Kiez bewerten', cta2: 'Kieze entdecken ↓', examples: 'Beispielbewertungen', live: 'Neueste Bewertungen',
    left: [['🔇', 'Wie ruhig ist es wirklich? Ruhe, Sicherheit und Sauberkeit – bewertet von Leuten, die dort gewohnt haben.'],
           ['🏢', 'Das Haus von innen kennen: Heizung, Zustand und Hausverwaltung, bevor du den Mietvertrag unterschreibst.']],
    right: [['🕵️', 'Anonym schreiben: Du nutzt ein Pseudonym. Deine E-Mail wird nie angezeigt.'],
            ['⚖️', 'Fair moderiert: Keine Namen von Privatpersonen, jede Bewertung kann gemeldet werden.']],
  },
  en: {
    h1: 'Read first, then move in.',
    sub: 'Honest experiences from tenants about Berlin neighbourhoods and buildings – free and independent.',
    cta1: 'Rate a neighbourhood', cta2: 'Explore neighbourhoods ↓', examples: 'Example reviews', live: 'Latest reviews',
    left: [['🔇', 'How quiet is it really? Noise, safety and cleanliness – rated by people who lived there.'],
           ['🏢', 'Know the building from the inside: heating, condition and management, before you sign the lease.']],
    right: [['🕵️', 'Write anonymously: you use a pseudonym. Your e-mail is never shown.'],
            ['⚖️', 'Fairly moderated: no names of private persons, every review can be reported.']],
  },
  tr: {
    h1: 'Önce oku, sonra taşın.',
    sub: "Berlin'deki mahalleler ve binalar hakkında kiracıların dürüst deneyimleri – ücretsiz ve bağımsız.",
    cta1: 'Mahalle değerlendir', cta2: 'Mahalleleri keşfet ↓', examples: 'Örnek yorumlar', live: 'Son yorumlar',
    left: [['🔇', 'Gerçekten ne kadar sessiz? Sessizlik, güvenlik ve temizlik – orada oturmuş kişiler puanlıyor.'],
           ['🏢', 'Binayı içeriden tanı: Kalorifer, bina durumu ve yönetim, kira sözleşmesini imzalamadan önce.']],
    right: [['🕵️', 'Anonim yaz: Takma ad kullanırsın, e-postan asla gösterilmez.'],
            ['⚖️', 'Adil denetim: Özel kişilerin ismi yazılmaz, her yorum bildirilebilir.']],
  },
}

interface Card { kiez: string; stars: number; text: string }

export function Landing({ reviews, onRate, onExplore }: { reviews: Review[]; onRate: () => void; onExplore: () => void }) {
  const { lang } = useI18n()
  const x = TXT[lang]
  const real: Card[] = reviews.slice(0, 12).map((r) => {
    const v = Object.values(r.ratings)
    return { kiez: kiezById(r.kiez_id ?? '')?.name ?? '', stars: v.reduce((a, b) => a + b, 0) / (v.length || 1), text: r.text }
  })
  const useReal = real.length >= 4
  const cards = useReal ? real : EXAMPLES
  const feature = ([icon, text]: [string, string]) => (
    <div className="feature" key={text}><span className="feature-icon">{icon}</span><p>{text}</p></div>
  )

  return (
    <section className="landing">
      <div className="landing-head">
        <h1>{x.h1}</h1>
        <p className="landing-sub">{x.sub}</p>
      </div>
      <div className="landing-grid">
        <div className="features left">{x.left.map(feature)}</div>
        <div className="phone" aria-hidden="true">
          <div className="phone-notch" />
          <div className="phone-top"><span className="phone-logo">🏘️ Nachba<b>Rate</b></span><span className="phone-label">{useReal ? x.live : x.examples}</span></div>
          <div className="phone-screen">
            <div className="phone-feed">
              {[...cards, ...cards].map((c, i) => (
                <div className="phone-card" key={i}>
                  <div className="phone-card-head"><strong>{c.kiez}</strong><Stars value={c.stars} size={12} /></div>
                  <p>{c.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="features right">{x.right.map(feature)}</div>
        <div className="landing-cta">
          <button onClick={onRate}>{x.cta1}</button>
          <button className="secondary" onClick={onExplore}>{x.cta2}</button>
        </div>
      </div>
    </section>
  )
}
