// Legal pages. DRAFTS – must be completed with real data and checked by a lawyer before launch.
// Placeholders in [ECKIGEN KLAMMERN] must be replaced.
import { useI18n } from '../lib/i18n'

const Draft = () => {
  const { lang } = useI18n()
  return <p className="draft">{lang === 'tr' ? 'TASLAK – yayına almadan önce avukata kontrol ettirilmeli.' : 'ENTWURF – vor dem Livegang anwaltlich prüfen lassen.'}</p>
}

export function Impressum() {
  return (
    <div className="legal">
      <h1>Impressum</h1><Draft />
      <p>Angaben gemäß § 5 DDG</p>
      <p>[VORNAME NACHNAME]<br />[STRASSE HAUSNUMMER]<br />[PLZ] Berlin</p>
      <h2>Kontakt</h2>
      <p>E-Mail: [KONTAKT@E-MAIL]<br />Telefon: [TELEFONNUMMER]</p>
      <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
      <p>[VORNAME NACHNAME], Anschrift wie oben</p>
      <h2>Zentrale Kontaktstelle nach Art. 11, 12 DSA</h2>
      <p>E-Mail: [KONTAKT@E-MAIL] – Sprachen: Deutsch, Englisch, Türkisch</p>
      <h2>Verbraucherstreitbeilegung</h2>
      <p>Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
    </div>
  )
}

export function Datenschutz() {
  return (
    <div className="legal">
      <h1>Datenschutzerklärung</h1><Draft />
      <h2>1. Verantwortlicher</h2>
      <p>[VORNAME NACHNAME], [ANSCHRIFT], [KONTAKT@E-MAIL]</p>
      <h2>2. Welche Daten wir verarbeiten</h2>
      <ul>
        <li><strong>Hosting:</strong> Die Website wird über GitHub Pages (GitHub Inc., USA) ausgeliefert. Dabei verarbeitet GitHub technisch notwendige Zugriffsdaten (z. B. IP-Adresse). Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO. GitHub ist unter dem EU-US Data Privacy Framework zertifiziert.</li>
        <li><strong>Konto:</strong> Zum Schreiben von Bewertungen speichern wir deine E-Mail-Adresse und ein verschlüsseltes Passwort. Die E-Mail-Adresse wird nie öffentlich angezeigt. Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO. Mindestalter: 16 Jahre.</li>
        <li><strong>Bewertungen:</strong> Pseudonym, Bewertungstext, Sterne, Wohnzeitraum. Diese Inhalte sind öffentlich sichtbar. Wir geben die Identität von Verfasser:innen nur heraus, wenn wir gesetzlich dazu verpflichtet sind (z. B. § 21 TDDDG).</li>
        <li><strong>Meldungen:</strong> Grund, Begründung und E-Mail der meldenden Person, zur Bearbeitung nach Art. 16, 17 DSA.</li>
        <li><strong>E-Mail-Versand:</strong> Login-E-Mails werden über Google Gmail (Google Ireland Ltd.) versendet; dabei werden deine E-Mail-Adresse und der Inhalt der Login-E-Mail an Google übermittelt. Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO.</li>
        <li><strong>Datenbank:</strong> Supabase (Supabase Inc.), Serverstandort Frankfurt am Main (EU). Auftragsverarbeitungsvertrag nach Art. 28 DSGVO.</li>
        <li><strong>Karte:</strong> Kartenkacheln von OpenFreeMap. Die Karte wird erst geladen, wenn du auf „Karte laden“ klickst (Einwilligung, Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG); dabei wird deine IP-Adresse an den Kartenserver übertragen. Deine Auswahl speichern wir auf Wunsch im Browser.</li>
        <li><strong>Ortssuche:</strong> Photon (komoot GmbH, Deutschland), nur wenn du etwas in das Suchfeld eingibst; dabei werden Suchbegriff und IP-Adresse übertragen.</li>
      </ul>
      <p>Wir verwenden keine Tracking-Cookies und keine Werbung. Im Browser speichern wir nur die Spracheinstellung und – nach dem Login – die Sitzung (technisch notwendig, § 25 Abs. 2 TDDDG).</p>
      <h2>3. Speicherdauer</h2>
      <p>Konto- und Bewertungsdaten bis zur Löschung des Kontos. Meldungen bis zu 12 Monate nach der Entscheidung.</p>
      <h2>4. Deine Rechte</h2>
      <p>Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit, Widerspruch (Art. 15–21 DSGVO) sowie Beschwerde bei einer Aufsichtsbehörde, z. B. der Berliner Beauftragten für Datenschutz und Informationsfreiheit, dem Prezes Urzędu Ochrony Danych Osobowych (Polen) oder dem Úřad pro ochranu osobních údajů (Tschechien).</p>
      <p>Unter „Mein Konto“ kannst du deine Daten jederzeit selbst herunterladen (Art. 15, 20 DSGVO), einzelne Bewertungen löschen und dein Konto samt allen Bewertungen löschen (Art. 17 DSGVO).</p>
    </div>
  )
}

export function Nutzungsbedingungen() {
  return (
    <div className="legal">
      <h1>Nutzungsbedingungen</h1><Draft />
      <h2>1. Was NachbaRate ist</h2>
      <p>NachbaRate ist eine kostenlose Plattform, auf der Mieter:innen ihre Erfahrungen mit Wohnvierteln und Mehrfamilienhäusern in Deutschland, Polen und Tschechien teilen.</p>
      <h2>2. Was bewertet werden darf</h2>
      <ul>
        <li>Wohnviertel bzw. Orte und Mehrfamilienhäuser als Ganzes.</li>
        <li><strong>Nicht erlaubt:</strong> einzelne Wohnungen oder Etagen, Einfamilienhäuser, Namen oder erkennbare Beschreibungen von Privatpersonen (Nachbar:innen, private Vermieter:innen), Kontaktdaten.</li>
      </ul>
      <h2>3. Regeln für Bewertungen</h2>
      <ul>
        <li>Nur eigene Erfahrungen. Du musst selbst dort gewohnt haben bzw. das Viertel aus eigener Erfahrung kennen.</li>
        <li>Meinungen sind erlaubt. Tatsachenbehauptungen (z. B. „Schimmel im Keller“) müssen wahr sein; auf Nachfrage musst du sie belegen können (z. B. Mietvertrag, Fotos).</li>
        <li>Keine Beleidigungen, keine Schmähkritik, keine Diskriminierung, keine Werbung.</li>
        <li>Keine gekauften oder selbst verfassten Bewertungen von Eigentümer:innen oder Verwaltungen.</li>
        <li>Pro Person eine Bewertung je Viertel bzw. Haus.</li>
      </ul>
      <h2>4. Meldungen und Moderation (Art. 16, 17, 20 DSA)</h2>
      <p>Jede Person kann eine Bewertung über „Melden“ beanstanden. Wir prüfen die Meldung, holen ggf. eine Stellungnahme samt Nachweisen der Verfasser:in ein und entscheiden, ob die Bewertung bleibt oder entfernt wird. Beide Seiten erhalten eine begründete Entscheidung und können innerhalb von 6 Monaten per E-Mail an [KONTAKT@E-MAIL] widersprechen.</p>
      <h2>5. Rechte an Inhalten</h2>
      <p>Du räumst uns ein einfaches, unentgeltliches Recht ein, deine Bewertung auf NachbaRate zu veröffentlichen. Du kannst sie jederzeit löschen lassen.</p>
      <h2>6. Konto-Sperrung</h2>
      <p>Bei wiederholten Verstößen können wir Konten nach vorheriger Warnung sperren (Art. 23 DSA).</p>
    </div>
  )
}

export function SoFunktioniert() {
  return (
    <div className="legal">
      <h1>So funktionieren Bewertungen</h1>
      <p>Transparenzhinweis nach § 5b Abs. 3 UWG:</p>
      <ul>
        <li>Bewertungen werden nach dem Absenden sofort veröffentlicht. Ein automatischer Filter blockiert Kontaktdaten, Namen von Privatpersonen, Wohnungsangaben und Beleidigungen.</li>
        <li>Wir prüfen <strong>nicht</strong> bei jeder Bewertung, ob die Person wirklich dort gewohnt hat. Alle Verfasser:innen bestätigen dies beim Absenden.</li>
        <li>Das Abzeichen „✔ Verifizierte:r Mieter:in“ erhalten nur Bewertungen, deren Verfasser:in uns einen Nachweis (z. B. Mietvertrag oder Meldebescheinigung) gezeigt hat. Der Nachweis wird nach der Prüfung gelöscht.</li>
        <li>Niemand kann für bessere Bewertungen bezahlen. Wir löschen Bewertungen nur, wenn sie gegen unsere Regeln oder gegen Gesetze verstoßen – nicht, weil sie negativ sind.</li>
        <li>Die Gesamtnote ist der einfache Durchschnitt aller Sterne aller veröffentlichten Bewertungen.</li>
      </ul>
    </div>
  )
}
