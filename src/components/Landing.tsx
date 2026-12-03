import { useEffect, useState, type ReactNode } from 'react'
import { useI18n, type Lang } from '../lib/i18n'
import type { Review } from '../lib/types'
import { kiezById } from '../data/berlin'

// Shown in the phones while there are fewer than 4 real reviews. Always labelled as examples:
// presenting invented reviews as genuine would be misleading (§ 5 UWG).
const EXAMPLES = [
  { kiez: 'Neukölln, Berlin', stars: 4, text: 'Abends belebt, aber in den Seitenstraßen erstaunlich ruhig. Das Tempelhofer Feld ist direkt um die Ecke.' },
  { kiez: 'Mokotów, Warszawa', stars: 4.5, text: 'Spokojna okolica, dużo zieleni i dobre połączenie metrem. Czynsze niestety wysokie.' },
  { kiez: 'Ehrenfeld, Köln', stars: 3.5, text: 'Viele Cafés und Kultur, gute Anbindung. Am Wochenende rund um die Venloer Straße laut.' },
  { kiez: 'Žižkov, Praha', stars: 3.5, text: 'Živá čtvrť se spoustou hospod. Staré domy, v zimě občas problémy s topením.' },
  { kiez: 'Linden, Hannover', stars: 4, text: 'Bunt und lebendig, alles zu Fuß erreichbar. Parkplätze sind schwer zu finden.' },
  { kiez: 'Kazimierz, Kraków', stars: 3, text: 'Piękna dzielnica, ale w weekendy bardzo głośno przez turystów i bary.' },
]

type Copy = {
  h1a: string; h1b: string; sub: string; cta1: string; cta2: string; example: string; latest: string
  sky: string; featTitle: string; feats: [string, string][]
  strengths: string; weaknesses: string; good: string[]; bad: string[]; ranking: string; search: string
}

const TXT: Record<Lang, Copy> = {
  de: {
    h1a: 'Wie wohnt es sich dort wirklich?', h1b: 'Frag die, die schon da waren.',
    sub: 'Lärm, Heizung, Hausverwaltung, Nachbarschaft – was in keiner Wohnungsanzeige steht, erzählen frühere Mieter:innen auf NachbaRate. In ganz Deutschland, Polen und Tschechien.',
    cta1: 'Viertel bewerten', cta2: 'Karte ansehen', example: 'Beispiel', latest: 'Neueste Bewertungen',
    sky: 'Deutschland. Polska. Česko.',
    featTitle: 'Was du vor dem Einzug wissen solltest',
    feats: [
      ['Echte Erfahrungen', 'Wie es sich in einem Haus oder Viertel wirklich lebt – erzählt von Menschen, die dort gewohnt haben.'],
      ['Das Viertel auf einen Blick', 'Stärken und Schwächen eines Viertels in Sekunden, statt hunderte Kommentare zu lesen.'],
      ['Scores & Rankings', 'Vergleiche Viertel und Städte nach Ruhe, Sicherheit, ÖPNV und mehr.'],
      ['Auf der Karte entdecken', 'Finde bewertete Häuser und Viertel direkt auf der Karte.'],
    ],
    strengths: 'Stärken', weaknesses: 'Schwächen', good: ['Viel Grün', 'Gute U-Bahn', 'Cafés'], bad: ['Laute Hauptstraße', 'Hohe Mieten'],
    ranking: 'Städte nach Ruhe', search: 'Adresse suchen …',
  },
  en: {
    h1a: 'What is it really like to live there?', h1b: 'Ask the people who did.',
    sub: 'Noise, heating, property management, neighbours – what no listing tells you, former tenants share on NachbaRate. Across Germany, Poland and the Czech Republic.',
    cta1: 'Rate a neighbourhood', cta2: 'Open the map', example: 'Example', latest: 'Latest reviews',
    sky: 'Deutschland. Polska. Česko.',
    featTitle: 'What to know before you move in',
    feats: [
      ['Real experiences', 'What life in a building or neighbourhood is really like – told by people who lived there.'],
      ['Neighbourhood at a glance', 'Strengths and weaknesses in seconds instead of reading hundreds of comments.'],
      ['Scores & rankings', 'Compare neighbourhoods and cities by quietness, safety, transport and more.'],
      ['Explore on the map', 'Find rated buildings and neighbourhoods right on the map.'],
    ],
    strengths: 'Strengths', weaknesses: 'Weaknesses', good: ['Lots of green', 'Good U-Bahn', 'Cafés'], bad: ['Noisy main road', 'High rents'],
    ranking: 'Cities by quietness', search: 'Search address …',
  },
  pl: {
    h1a: 'Jak naprawdę się tam mieszka?', h1b: 'Zapytaj tych, którzy tam byli.',
    sub: 'Hałas, ogrzewanie, zarządca, sąsiedzi – to, czego nie ma w żadnym ogłoszeniu, opowiadają byli najemcy na NachbaRate. W całych Niemczech, Polsce i Czechach.',
    cta1: 'Oceń dzielnicę', cta2: 'Otwórz mapę', example: 'Przykład', latest: 'Najnowsze opinie',
    sky: 'Deutschland. Polska. Česko.',
    featTitle: 'Co warto wiedzieć przed przeprowadzką',
    feats: [
      ['Prawdziwe doświadczenia', 'Jak naprawdę żyje się w budynku czy dzielnicy – opowiedziane przez ludzi, którzy tam mieszkali.'],
      ['Dzielnica w skrócie', 'Mocne i słabe strony dzielnicy w kilka sekund zamiast czytania setek komentarzy.'],
      ['Oceny i rankingi', 'Porównuj dzielnice i miasta pod względem ciszy, bezpieczeństwa, komunikacji i nie tylko.'],
      ['Odkrywaj na mapie', 'Znajdź ocenione budynki i dzielnice bezpośrednio na mapie.'],
    ],
    strengths: 'Mocne strony', weaknesses: 'Słabe strony', good: ['Dużo zieleni', 'Dobre metro', 'Kawiarnie'], bad: ['Głośna ulica', 'Wysokie czynsze'],
    ranking: 'Miasta według ciszy', search: 'Szukaj adresu …',
  },
  cs: {
    h1a: 'Jak se tam doopravdy bydlí?', h1b: 'Zeptej se těch, kdo tam byli.',
    sub: 'Hluk, topení, správa domu, sousedé – co v žádném inzerátu nenajdeš, vyprávějí bývalí nájemníci na NachbaRate. V celém Německu, Polsku a Česku.',
    cta1: 'Ohodnotit čtvrť', cta2: 'Otevřít mapu', example: 'Příklad', latest: 'Nejnovější hodnocení',
    sky: 'Deutschland. Polska. Česko.',
    featTitle: 'Co vědět před stěhováním',
    feats: [
      ['Skutečné zkušenosti', 'Jak se v domě nebo čtvrti opravdu žije – podle lidí, kteří tam bydleli.'],
      ['Čtvrť na první pohled', 'Silné a slabé stránky čtvrti během pár sekund, bez čtení stovek komentářů.'],
      ['Skóre a žebříčky', 'Porovnej čtvrti a města podle klidu, bezpečnosti, MHD a dalšího.'],
      ['Objevuj na mapě', 'Najdi hodnocené domy a čtvrti přímo na mapě.'],
    ],
    strengths: 'Silné stránky', weaknesses: 'Slabé stránky', good: ['Hodně zeleně', 'Dobré metro', 'Kavárny'], bad: ['Hlučná ulice', 'Vysoké nájmy'],
    ranking: 'Města podle klidu', search: 'Hledat adresu …',
  },
  tr: {
    h1a: 'Orada yaşamak gerçekten nasıl?', h1b: 'Daha önce oturanlara sor.',
    sub: "Gürültü, kalorifer, bina yönetimi, komşuluk – hiçbir ilanda yazmayanları eski kiracılar NachbaRate'te anlatıyor. Almanya, Polonya ve Çekya'nın tamamında.",
    cta1: 'Mahalle değerlendir', cta2: 'Haritayı aç', example: 'Örnek', latest: 'Son yorumlar',
    sky: 'Deutschland. Polska. Česko.',
    featTitle: 'Taşınmadan önce bilmen gerekenler',
    feats: [
      ['Gerçek deneyimler', 'Bir binada ya da mahallede yaşamanın gerçekte nasıl olduğunu, orada oturmuş kişilerden öğren.'],
      ['Mahalle tek bakışta', 'Yüzlerce yorumu tek tek okumadan, mahallenin güçlü ve zayıf yönlerini saniyeler içinde gör.'],
      ['Skorlar ve sıralamalar', 'Mahalleleri ve şehirleri sessizlik, güvenlik, ulaşım ve daha fazlasına göre karşılaştır.'],
      ['Haritada keşfet', 'Puanlanmış binaları ve mahalleleri doğrudan haritada bul.'],
    ],
    strengths: 'Güçlü yönler', weaknesses: 'Zayıf yönler', good: ['Bol yeşil alan', 'İyi U-Bahn', 'Kafeler'], bad: ['Gürültülü cadde', 'Yüksek kira'],
    ranking: 'Sessizliğe göre şehirler', search: 'Adres ara …',
  },
}

const Star = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" /></svg>
)

const Score = ({ v }: { v: number }) => <span className="score-pill"><Star /> {v.toFixed(1)}</span>

function Phone({ children, label, className = '' }: { children: ReactNode; label?: string; className?: string }) {
  return (
    <div className={'phone ' + className} aria-hidden="true">
      <div className="phone-island" />
      <div className="phone-status"><span>9:41</span><span className="phone-bars"><i /><i /><i /></span></div>
      <div className="phone-screen">{children}</div>
      {label && <span className="phone-tag">{label}</span>}
    </div>
  )
}

interface Card { kiez: string; stars: number; text: string }

function Feed({ cards }: { cards: Card[] }) {
  return (
    <div className="feed-window">
      <div className="feed">
        {[...cards, ...cards].map((c, i) => (
          <div className="feed-card" key={i}>
            <div className="feed-head"><strong>{c.kiez}</strong><Score v={c.stars} /></div>
            <p>{c.text}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function KiezSheet({ x }: { x: Copy }) {
  return (
    <div className="sheet">
      <div className="sheet-title"><div><strong>Neukölln</strong><small>Berlin</small></div><span className="big-score">4.1</span></div>
      {[['Ruhe', 3.4], ['Sicherheit', 3.8], ['ÖPNV', 4.8], ['Grün', 4.5]].map(([k, v]) => (
        <div className="mini-bar" key={k as string}><span>{k}</span><b><i style={{ width: `${(v as number) * 20}%` }} /></b><em>{(v as number).toFixed(1)}</em></div>
      ))}
      <div className="chip-label">{x.strengths}</div>
      <div className="chips">{x.good.map((g) => <span key={g} className="chip good">{g}</span>)}</div>
      <div className="chip-label">{x.weaknesses}</div>
      <div className="chips">{x.bad.map((g) => <span key={g} className="chip bad">{g}</span>)}</div>
    </div>
  )
}

function Ranking({ x }: { x: Copy }) {
  const rows: [string, number][] = [['Freiburg', 4.6], ['Kraków', 4.4], ['Leipzig', 4.1], ['Brno', 3.9], ['Warszawa', 3.6], ['Berlin', 3.2]]
  return (
    <div className="sheet">
      <div className="sheet-title"><strong>{x.ranking}</strong></div>
      {rows.map(([n, v], i) => (
        <div className={'rank-row' + (i === 2 ? ' active' : '')} key={n}><span className="rank-no">#{i + 1}</span><span className="rank-name">{n}</span><Score v={v} /></div>
      ))}
    </div>
  )
}

// Berlin outline drawn from the district polygons, with a few score pins.
function MiniMap({ x }: { x: Copy }) {
  const [paths, setPaths] = useState<string[]>([])
  useEffect(() => {
    fetch('./bezirke.geojson').then((r) => r.json()).then((gj: { features: { geometry: { type: string; coordinates: number[][][] | number[][][][] } }[] }) => {
      const [x0, x1, y0, y1] = [13.08, 13.77, 52.33, 52.68]
      const px = (lon: number) => ((lon - x0) / (x1 - x0)) * 260
      const py = (lat: number) => ((y1 - lat) / (y1 - y0)) * 300
      setPaths(gj.features.flatMap((f) => {
        const polys = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) as number[][][][]
        return polys.map((poly) => poly[0].map(([lo, la], i) => `${i ? 'L' : 'M'}${px(lo).toFixed(1)},${py(la).toFixed(1)}`).join('') + 'Z')
      }))
    }).catch(() => {})
  }, [])
  const pins: [number, number, number][] = [[118, 120, 3.6], [150, 150, 4.2], [95, 175, 2.8], [175, 200, 4.5], [70, 95, 3.9], [190, 110, 3.1], [130, 230, 4.7]]
  return (
    <div className="minimap">
      <div className="map-search">{x.search}</div>
      <svg viewBox="0 0 260 300">
        {paths.map((d, i) => <path key={i} d={d} />)}
        {pins.map(([cx, cy, v]) => (
          <g key={`${cx}-${cy}`} transform={`translate(${cx},${cy})`}>
            <rect x="-20" y="-9" width="40" height="18" rx="9" /><text x="-6" y="3.5">{v.toFixed(1)}</text>
            <path className="pin-star" d="M-12 -5l1.5 3 3.3.4-2.4 2.3.6 3.3L-12 2.4-14.9 4l.6-3.3-2.4-2.3 3.3-.4z" />
          </g>
        ))}
      </svg>
    </div>
  )
}

// Line drawing of a Berlin street: Altbau facades, a Plattenbau, the TV tower in the back.
function Skyline() {
  const rnd = (i: number) => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s) }
  const blocks = [
    { x: 0, w: 150, h: 330, cols: 4, roof: 'flat' }, { x: 150, w: 110, h: 270, cols: 3, roof: 'gable' },
    { x: 260, w: 140, h: 360, cols: 4, roof: 'flat' }, { x: 400, w: 120, h: 300, cols: 3, roof: 'mansard' },
    { x: 520, w: 170, h: 400, cols: 5, roof: 'flat' }, { x: 690, w: 120, h: 290, cols: 3, roof: 'gable' },
    { x: 810, w: 210, h: 440, cols: 7, roof: 'platte' }, { x: 1020, w: 130, h: 320, cols: 3, roof: 'mansard' },
    { x: 1150, w: 150, h: 360, cols: 4, roof: 'flat' }, { x: 1300, w: 120, h: 280, cols: 3, roof: 'gable' },
    { x: 1420, w: 180, h: 380, cols: 5, roof: 'flat' },
  ]
  const H = 520
  let n = 0
  return (
    <svg className="skyline" viewBox="0 0 1600 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g className="tower">
        <line x1="1240" y1="40" x2="1240" y2="200" /><circle cx="1240" cy="215" r="20" /><line x1="1240" y1="235" x2="1240" y2="320" />
        <line x1="1232" y1="320" x2="1226" y2="520" /><line x1="1248" y1="320" x2="1254" y2="520" />
      </g>
      {blocks.map((b, bi) => {
        const top = H - b.h
        const rows = Math.floor((b.h - 70) / 46)
        const cw = b.w / b.cols
        return (
          <g key={bi} className="block">
            <rect x={b.x} y={top} width={b.w} height={b.h} className="facade" />
            {b.roof === 'gable' && <path d={`M${b.x} ${top} L${b.x + b.w / 2} ${top - 40} L${b.x + b.w} ${top}`} />}
            {b.roof === 'mansard' && <path d={`M${b.x} ${top} L${b.x + 14} ${top - 30} L${b.x + b.w - 14} ${top - 30} L${b.x + b.w} ${top}`} />}
            {b.roof === 'flat' && <line x1={b.x - 4} y1={top} x2={b.x + b.w + 4} y2={top} className="cornice" />}
            <line x1={b.x} y1={H - 62} x2={b.x + b.w} y2={H - 62} />
            <rect x={b.x + b.w / 2 - 14} y={H - 52} width={28} height={52} />
            {Array.from({ length: rows }).flatMap((_, r) => Array.from({ length: b.cols }).map((_, c) => {
              n++
              const lit = rnd(n) > 0.74
              const wx = b.x + c * cw + cw * 0.25
              const wy = top + 24 + r * 46
              return <rect key={`${r}-${c}`} x={wx} y={wy} width={cw * 0.5} height={b.roof === 'platte' ? 20 : 28} className={lit ? 'win lit' : 'win'} />
            }))}
          </g>
        )
      })}
      <line x1="0" y1={H - 1} x2="1600" y2={H - 1} />
    </svg>
  )
}

export function Landing({ reviews, onRate, onExplore, nameOf }: { reviews: Review[]; onRate: () => void; onExplore: () => void; nameOf?: (id: string) => string }) {
  const { lang } = useI18n()
  const x = TXT[lang]
  const real: Card[] = reviews.slice(0, 12).map((r) => {
    const v = Object.values(r.ratings)
    return { kiez: nameOf?.(r.kiez_id ?? '') ?? kiezById(r.kiez_id ?? '')?.name ?? '', stars: v.reduce((a, b) => a + b, 0) / (v.length || 1), text: r.text }
  })
  const useReal = real.length >= 4
  const cards = useReal ? real : EXAMPLES

  return (
    <div className="landing">
      <section className="lp-hero">
        <div className="lp-hero-inner">
          <div className="lp-copy">
            <h1>{x.h1a}<br /><span>{x.h1b}</span></h1>
            <p>{x.sub}</p>
            <div className="lp-cta">
              <button className="btn-yellow" onClick={onRate}>{x.cta1}</button>
              <button className="btn-ghost" onClick={onExplore}>{x.cta2}</button>
            </div>
          </div>
          <div className="lp-phones">
            <Phone className="back left" label={x.example}><KiezSheet x={x} /></Phone>
            <Phone className="back right" label={x.example}><Ranking x={x} /></Phone>
            <Phone className="front" label={useReal ? x.latest : x.example}><Feed cards={cards} /></Phone>
          </div>
        </div>
      </section>

      <section className="lp-sky">
        <div className="lp-sky-text">{x.sky}</div>
        <div className="lp-sky-art">
          <Skyline />
          {[[8, 46, 4.6], [31, 60, 2.8], [55, 40, 3.9], [61, 70, 2.1], [87, 52, 4.8]].map(([l, t, v]) => (
            <span key={l} className="sky-badge" style={{ left: `${l}%`, top: `${t}%` }}><Star /> {v.toFixed(1)}</span>
          ))}
        </div>
      </section>

      <section className="lp-features">
        <h2>{x.featTitle}</h2>
        <div className="lp-grid">
          {x.feats.map(([title, text], i) => (
            <article key={title} className={'lp-card ' + (i % 2 ? 'yellow' : 'dark')}>
              <h3>{title}</h3>
              <p>{text}</p>
              <Phone className="card-phone" label={i === 0 && useReal ? x.latest : x.example}>
                {i === 0 && <Feed cards={cards.slice(1).concat(cards.slice(0, 1))} />}
                {i === 1 && <KiezSheet x={x} />}
                {i === 2 && <Ranking x={x} />}
                {i === 3 && <MiniMap x={x} />}
              </Phone>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
