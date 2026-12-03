// The 96 official Ortsteile (localities) of Berlin, grouped by Bezirk (district).
export const BEZIRKE: Record<string, string[]> = {
  'Mitte': ['Mitte', 'Moabit', 'Hansaviertel', 'Tiergarten', 'Wedding', 'Gesundbrunnen'],
  'Friedrichshain-Kreuzberg': ['Friedrichshain', 'Kreuzberg'],
  'Pankow': ['Prenzlauer Berg', 'Weißensee', 'Blankenburg', 'Heinersdorf', 'Karow', 'Stadtrandsiedlung Malchow', 'Pankow', 'Blankenfelde', 'Buch', 'Französisch Buchholz', 'Niederschönhausen', 'Rosenthal', 'Wilhelmsruh'],
  'Charlottenburg-Wilmersdorf': ['Charlottenburg', 'Wilmersdorf', 'Schmargendorf', 'Grunewald', 'Westend', 'Charlottenburg-Nord', 'Halensee'],
  'Spandau': ['Spandau', 'Haselhorst', 'Siemensstadt', 'Staaken', 'Gatow', 'Kladow', 'Hakenfelde', 'Falkenhagener Feld', 'Wilhelmstadt'],
  'Steglitz-Zehlendorf': ['Steglitz', 'Lichterfelde', 'Lankwitz', 'Zehlendorf', 'Dahlem', 'Nikolassee', 'Wannsee'],
  'Tempelhof-Schöneberg': ['Schöneberg', 'Friedenau', 'Tempelhof', 'Mariendorf', 'Marienfelde', 'Lichtenrade'],
  'Neukölln': ['Neukölln', 'Britz', 'Buckow', 'Rudow', 'Gropiusstadt'],
  'Treptow-Köpenick': ['Alt-Treptow', 'Plänterwald', 'Baumschulenweg', 'Johannisthal', 'Niederschöneweide', 'Altglienicke', 'Adlershof', 'Bohnsdorf', 'Oberschöneweide', 'Köpenick', 'Friedrichshagen', 'Rahnsdorf', 'Grünau', 'Müggelheim', 'Schmöckwitz'],
  'Marzahn-Hellersdorf': ['Marzahn', 'Biesdorf', 'Kaulsdorf', 'Mahlsdorf', 'Hellersdorf'],
  'Lichtenberg': ['Friedrichsfelde', 'Karlshorst', 'Lichtenberg', 'Falkenberg', 'Malchow', 'Wartenberg', 'Neu-Hohenschönhausen', 'Alt-Hohenschönhausen', 'Fennpfuhl', 'Rummelsburg'],
  'Reinickendorf': ['Reinickendorf', 'Tegel', 'Konradshöhe', 'Heiligensee', 'Frohnau', 'Hermsdorf', 'Waidmannslust', 'Lübars', 'Wittenau', 'Märkisches Viertel', 'Borsigwalde'],
}

export interface Kiez { id: string; name: string; bezirk: string }

export const slug = (s: string) =>
  s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/ł/g, 'l')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // ó→o, ř→r, ś→s …
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export const KIEZE: Kiez[] = Object.entries(BEZIRKE).flatMap(([bezirk, names]) =>
  names.map((name) => ({ id: slug(name), name, bezirk })))

export const kiezById = (id: string) => KIEZE.find((k) => k.id === id)

// Rough bounding box of Berlin, used to keep address search inside the city.
export const BERLIN_BBOX: [number, number, number, number] = [13.08, 52.33, 13.77, 52.68]
