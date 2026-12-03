// Blocks content that would expose private persons or single flats.
// Returns a list of problem keys (translated in the UI); empty list = ok.
// This is a first line of defence only: reports + manual moderation remain required.

const RULES: { key: string; re: RegExp }[] = [
  // e-mail addresses
  { key: 'email', re: /[\w.+-]+@[\w-]+\.[\w.]+/i },
  // phone numbers: start with + or 0, at least 7 digits (so "2019-2024" is not a phone number)
  { key: 'phone', re: /(?<!\d)(?:\+\d{2}|0)[\d\s/()-]{5,}\d/ },
  // flat-level location: "3. OG", "2. Etage", "4. Stock", "VH links", "Whg. 12", "Wohnung 5", "WE 7", "Dachgeschoss links"
  { key: 'flat', re: /\b\d{1,2}\s*\.?\s*(og|obergeschoss|etage|stock|stockwerk)\b/i },
  { key: 'flat', re: /\b(whg\.?|wohnung|we|apartment|apt\.?|daire)\s*(nr\.?\s*)?\d+/i },
  { key: 'flat', re: /\b(eg|og|dg|erdgeschoss|dachgeschoss|hochparterre)\s+(links|rechts|mitte)\b/i },
  { key: 'flat', re: /\b(links|rechts|mitte)\s+im\s+\d/i },
  { key: 'flat', re: /\bkat\s*\d+|\d+\s*\.\s*kat\b/i },
  // named private persons: "Herr Müller", "Frau Schmidt", "Hr. Meier", "Familie Yılmaz", "Nachbar Hans Meier", "komşu Ahmet Yılmaz"
  { key: 'person', re: /(?<!\p{L})(?:[Hh]errn?|[Ff]rau|[Hh]r\.|[Ff]r\.|[Ff]amilie|[Ff]am\.|[Bb]ay|[Bb]ayan)\s+\p{Lu}\p{Ll}+/u },
  { key: 'person', re: /(?<!\p{L})(?:[Vv]ermieter(?:in)?|[Nn]achbar(?:in)?|[Hh]ausmeister(?:in)?|[Kk]omşu(?:m|su)?|[Ee]v sahibi)\s+(?:namens\s+)?\p{Lu}\p{Ll}+\s+\p{Lu}\p{Ll}+/u },
  // obvious insults (small starter list – extend in moderation)
  { key: 'insult', re: /(?<!\p{L})(arschloch|wichser|hurensohn|fotze|missgeburt|idiot(en)?|penner|schlampe|asi|assi|orospu|piç|şerefsiz|amk|bastard|scumbag|asshole)(?!\p{L})/iu },
]

export function checkText(text: string): string[] {
  const found = new Set<string>()
  for (const r of RULES) if (r.re.test(text)) found.add(r.key)
  return [...found]
}
