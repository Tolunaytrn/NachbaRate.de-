import { createContext, useContext, useState, type ReactNode } from 'react'

export type Lang = 'de' | 'en' | 'tr'

const de = {
  tagline: 'Ehrliche Erfahrungen von Mieter:innen zu Berliner Kiezen und Wohnhäusern',
  heroText: 'Wie ruhig ist der Kiez wirklich? Funktioniert die Heizung im Haus? Lies, was frühere Mieter:innen sagen – und teile deine eigene Erfahrung.',
  searchAddress: 'Adresse suchen (z. B. Weserstraße 12)',
  districts: 'Bezirke & Kieze',
  reviews: 'Bewertungen',
  noReviews: 'Noch keine Bewertungen. Sei die erste Person!',
  writeReview: 'Bewertung schreiben',
  rateKiez: 'Diesen Kiez bewerten',
  rateBuilding: 'Dieses Haus bewerten',
  rateNewBuilding: 'Ein Haus bewerten',
  overall: 'Gesamt',
  livedHere: 'Gewohnt',
  wouldReturn: 'Würde wieder hier wohnen',
  wouldNotReturn: 'Würde nicht wieder hier wohnen',
  verified: 'Verifizierte:r Mieter:in',
  report: 'Melden',
  replyFrom: 'Antwort der Hausverwaltung',
  back: 'Zurück',
  // criteria
  c_ruhe: 'Ruhe', c_sicherheit: 'Sicherheit', c_sauberkeit: 'Sauberkeit', c_oepnv: 'ÖPNV-Anbindung',
  c_einkaufen: 'Einkaufen', c_gruen: 'Grünflächen', c_nachbarschaft: 'Nachbarschaft',
  c_zustand: 'Zustand des Hauses', c_heizung: 'Heizung & Wasser', c_verwaltung: 'Hausverwaltung',
  // form
  pseudonym: 'Anzeigename (Pseudonym, kein echter Name nötig)',
  yourText: 'Deine Erfahrung',
  textHint: 'Beschreibe Ruhe, Umgebung, Zustand des Hauses usw. Keine Namen von Privatpersonen, keine Wohnungs- oder Etagenangaben, keine Kontaktdaten.',
  from: 'Von (Jahr)', to: 'Bis (Jahr)',
  returnQ: 'Würdest du wieder hier wohnen?', yes: 'Ja', no: 'Nein',
  confirmTenant: 'Ich habe selbst hier gewohnt bzw. kenne den Kiez aus eigener Erfahrung.',
  confirmMulti: 'Es handelt sich um ein Mehrfamilienhaus (kein Einfamilienhaus).',
  confirmTerms: 'Ich akzeptiere die Nutzungsbedingungen. Tatsachenbehauptungen muss ich auf Nachfrage belegen können.',
  submit: 'Veröffentlichen',
  thanks: 'Danke! Deine Bewertung ist online.',
  minChars: 'Mindestens 30 Zeichen.',
  rateAll: 'Bitte alle Kategorien bewerten.',
  f_email: 'Bitte keine E-Mail-Adressen.',
  f_phone: 'Bitte keine Telefonnummern.',
  f_flat: 'Bitte keine Wohnungs- oder Etagenangaben (z. B. „3. OG links“). Bewertet wird nur das ganze Haus.',
  f_person: 'Bitte keine Namen von Privatpersonen (Nachbar:innen, private Vermieter:innen).',
  f_insult: 'Bitte sachlich bleiben – Beleidigungen sind nicht erlaubt.',
  pickAddress: 'Adresse auswählen',
  noResults: 'Keine Adresse in Berlin gefunden.',
  // auth
  loginNeeded: 'Zum Schreiben brauchst du ein Konto. Wir schicken dir einen Login-Link per E-Mail. Deine E-Mail wird nie angezeigt.',
  email: 'E-Mail-Adresse', sendLink: 'Login-Link senden', linkSent: 'Link gesendet – bitte E-Mail prüfen.',
  logout: 'Abmelden',
  demo: 'Demo-Modus: Bewertungen werden nur in diesem Browser gespeichert.',
  // report
  reportTitle: 'Bewertung melden',
  reportIntro: 'Du hältst diese Bewertung für rechtswidrig oder falsch? Wir prüfen jede Meldung und informieren beide Seiten über die Entscheidung.',
  r_false_fact: 'Falsche Tatsachenbehauptung', r_personal_data: 'Persönliche Daten / Privatperson erkennbar',
  r_insult: 'Beleidigung', r_not_tenant: 'Verfasser:in hat nie dort gewohnt', r_spam: 'Spam / Werbung', r_other: 'Sonstiges',
  reason: 'Grund', details: 'Begründung', contact: 'Deine E-Mail für Rückfragen und die Entscheidung',
  sendReport: 'Meldung absenden', reportThanks: 'Danke. Wir prüfen die Meldung.',
  // footer
  impressum: 'Impressum', privacy: 'Datenschutz', terms: 'Nutzungsbedingungen', howReviews: 'So funktionieren Bewertungen',
  mapData: 'Kartendaten © OpenStreetMap-Mitwirkende · Bezirksgrenzen: Amt für Statistik Berlin-Brandenburg (CC BY)',
  latest: 'Neueste Bewertungen',
}

type Dict = typeof de

const en: Dict = {
  tagline: 'Honest experiences from tenants about Berlin neighbourhoods and buildings',
  heroText: 'How quiet is the neighbourhood really? Does the heating work? Read what former tenants say – and share your own experience.',
  searchAddress: 'Search address (e.g. Weserstraße 12)',
  districts: 'Districts & neighbourhoods', reviews: 'Reviews', noReviews: 'No reviews yet. Be the first!',
  writeReview: 'Write a review', rateKiez: 'Rate this neighbourhood', rateBuilding: 'Rate this building', rateNewBuilding: 'Rate a building',
  overall: 'Overall', livedHere: 'Lived here', wouldReturn: 'Would live here again', wouldNotReturn: 'Would not live here again',
  verified: 'Verified tenant', report: 'Report', replyFrom: 'Reply from the property management', back: 'Back',
  c_ruhe: 'Quietness', c_sicherheit: 'Safety', c_sauberkeit: 'Cleanliness', c_oepnv: 'Public transport',
  c_einkaufen: 'Shopping', c_gruen: 'Green spaces', c_nachbarschaft: 'Neighbours',
  c_zustand: 'Building condition', c_heizung: 'Heating & water', c_verwaltung: 'Property management',
  pseudonym: 'Display name (pseudonym, no real name needed)', yourText: 'Your experience',
  textHint: 'Describe noise, surroundings, building condition etc. No names of private persons, no flat or floor details, no contact data.',
  from: 'From (year)', to: 'To (year)', returnQ: 'Would you live here again?', yes: 'Yes', no: 'No',
  confirmTenant: 'I lived here myself / know this neighbourhood from my own experience.',
  confirmMulti: 'This is an apartment building (not a single-family house).',
  confirmTerms: 'I accept the terms of use. I must be able to prove factual claims on request.',
  submit: 'Publish', thanks: 'Thank you! Your review is online.', minChars: 'At least 30 characters.', rateAll: 'Please rate all categories.',
  f_email: 'No e-mail addresses, please.', f_phone: 'No phone numbers, please.',
  f_flat: 'No flat or floor details (e.g. "3rd floor left"). Only the whole building is rated.',
  f_person: 'No names of private persons (neighbours, private landlords).', f_insult: 'Please stay factual – insults are not allowed.',
  pickAddress: 'Choose address', noResults: 'No address found in Berlin.',
  loginNeeded: 'You need an account to write. We will e-mail you a login link. Your e-mail is never shown.',
  email: 'E-mail address', sendLink: 'Send login link', linkSent: 'Link sent – please check your e-mail.', logout: 'Log out',
  demo: 'Demo mode: reviews are stored only in this browser.',
  reportTitle: 'Report review', reportIntro: 'Do you think this review is unlawful or false? We check every report and inform both sides of the decision.',
  r_false_fact: 'False statement of fact', r_personal_data: 'Personal data / private person identifiable', r_insult: 'Insult',
  r_not_tenant: 'Author never lived there', r_spam: 'Spam / advertising', r_other: 'Other',
  reason: 'Reason', details: 'Explanation', contact: 'Your e-mail for questions and the decision', sendReport: 'Send report', reportThanks: 'Thank you. We will review the report.',
  impressum: 'Legal notice', privacy: 'Privacy', terms: 'Terms of use', howReviews: 'How reviews work',
  mapData: 'Map data © OpenStreetMap contributors · District borders: Amt für Statistik Berlin-Brandenburg (CC BY)',
  latest: 'Latest reviews',
}

const tr: Dict = {
  tagline: "Berlin'deki mahalleler ve binalar hakkında kiracıların dürüst deneyimleri",
  heroText: 'Mahalle gerçekten ne kadar sessiz? Binada kalorifer çalışıyor mu? Eski kiracıların yorumlarını oku, kendi deneyimini paylaş.',
  searchAddress: 'Adres ara (ör. Weserstraße 12)',
  districts: 'İlçeler ve mahalleler', reviews: 'Yorumlar', noReviews: 'Henüz yorum yok. İlk yorumu sen yaz!',
  writeReview: 'Yorum yaz', rateKiez: 'Bu mahalleyi değerlendir', rateBuilding: 'Bu binayı değerlendir', rateNewBuilding: 'Bir binayı değerlendir',
  overall: 'Genel', livedHere: 'Oturduğu dönem', wouldReturn: 'Yine burada otururum', wouldNotReturn: 'Bir daha burada oturmam',
  verified: 'Doğrulanmış kiracı', report: 'Bildir', replyFrom: 'Bina yönetiminin cevabı', back: 'Geri',
  c_ruhe: 'Sessizlik', c_sicherheit: 'Güvenlik', c_sauberkeit: 'Temizlik', c_oepnv: 'Toplu taşıma',
  c_einkaufen: 'Alışveriş', c_gruen: 'Yeşil alan', c_nachbarschaft: 'Komşuluk',
  c_zustand: 'Bina durumu', c_heizung: 'Isınma ve su', c_verwaltung: 'Bina yönetimi',
  pseudonym: 'Görünen ad (takma ad, gerçek isim gerekmez)', yourText: 'Deneyimin',
  textHint: 'Gürültü, çevre, bina durumu vb. anlat. Özel kişilerin ismi, daire/kat bilgisi ve iletişim bilgisi yazma.',
  from: 'Başlangıç (yıl)', to: 'Bitiş (yıl)', returnQ: 'Yine burada oturur muydun?', yes: 'Evet', no: 'Hayır',
  confirmTenant: 'Burada bizzat oturdum / bu mahalleyi kendi deneyimimden tanıyorum.',
  confirmMulti: 'Bu bir apartman (çok daireli bina), müstakil ev değil.',
  confirmTerms: 'Kullanım şartlarını kabul ediyorum. Olgu iddialarımı istendiğinde kanıtlamam gerekir.',
  submit: 'Yayınla', thanks: 'Teşekkürler! Yorumun yayında.', minChars: 'En az 30 karakter.', rateAll: 'Lütfen tüm kategorileri puanla.',
  f_email: 'Lütfen e-posta adresi yazma.', f_phone: 'Lütfen telefon numarası yazma.',
  f_flat: 'Lütfen daire veya kat bilgisi yazma (ör. "3. kat sol"). Sadece binanın tamamı değerlendirilir.',
  f_person: 'Lütfen özel kişilerin (komşu, bireysel ev sahibi) ismini yazma.', f_insult: 'Lütfen saygılı ol, hakaret yasak.',
  pickAddress: 'Adres seç', noResults: "Berlin'de adres bulunamadı.",
  loginNeeded: 'Yorum yazmak için hesap gerekir. E-postana giriş linki göndeririz. E-postan asla gösterilmez.',
  email: 'E-posta adresi', sendLink: 'Giriş linki gönder', linkSent: 'Link gönderildi, e-postanı kontrol et.', logout: 'Çıkış',
  demo: 'Demo modu: yorumlar sadece bu tarayıcıda saklanır.',
  reportTitle: 'Yorumu bildir', reportIntro: 'Bu yorumun hukuka aykırı veya yanlış olduğunu mu düşünüyorsun? Her bildirimi inceler, kararı iki tarafa da bildiririz.',
  r_false_fact: 'Yanlış olgu iddiası', r_personal_data: 'Kişisel veri / özel kişi tanınabiliyor', r_insult: 'Hakaret',
  r_not_tenant: 'Yazan kişi orada hiç oturmamış', r_spam: 'Spam / reklam', r_other: 'Diğer',
  reason: 'Sebep', details: 'Açıklama', contact: 'Sorular ve karar için e-postan', sendReport: 'Bildirimi gönder', reportThanks: 'Teşekkürler, bildirimi inceleyeceğiz.',
  impressum: 'Künye', privacy: 'Gizlilik', terms: 'Kullanım şartları', howReviews: 'Yorumlar nasıl işler',
  mapData: 'Harita verisi © OpenStreetMap katkıcıları · İlçe sınırları: Amt für Statistik Berlin-Brandenburg (CC BY)',
  latest: 'Son yorumlar',
}

const DICTS: Record<Lang, Dict> = { de, en, tr }
export type TKey = keyof Dict

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: TKey) => string }>(null!)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('lang') as Lang) || 'de')
  const setLang = (l: Lang) => { localStorage.setItem('lang', l); document.documentElement.lang = l; setLangState(l) }
  const t = (k: TKey) => DICTS[lang][k] ?? de[k]
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>
}

export const useI18n = () => useContext(Ctx)
