/**
 * Client-safe location hierarchy data and lookup helpers.
 *
 * This module is safe to import from client components: no "server-only"
 * imports, no server-only APIs.
 */

export interface Location {
  id: string;
  name: string;
}

export interface State {
  id: string;
  name: string;
  areas: Location[];
}

export interface Country {
  id: string;
  name: string;
  states: State[];
}

/** Raw hierarchy spec: [id, name, [stateName, ...areaNames]] per country. */
type RawCountry = [id: string, name: string, Array<[string, ...string[]]>];

const slug = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const norm = (value: string) => value.trim().toLowerCase();

const RAW: RawCountry[] = [
  [
    "nigeria",
    "Nigeria",
    [
      [
        "Lagos",
        "Lekki",
        "Ajah",
        "Victoria Island",
        "Ikoyi",
        "Ikeja",
        "Yaba",
        "Surulere",
        "Festac",
        "Magodo",
        "Maryland",
        "Ikoredu",
        "Epe",
        "Sangotedo",
        "Chevron",
        "Osapa London",
        "Ibeju-Lekki",
        "Apapa",
        "Agege",
        "Alimosho",
        "Other (Lagos)",
      ],
      [
        "Abuja (FCT)",
        "Maitama",
        "Asokoro",
        "Gwarinpa",
        "Wuse",
        "Jabi",
        "Garki",
        "Kubwa",
        "Lugbe",
        "Apo",
        "Life Camp",
        "Utako",
        "Kuje",
        "Other (Abuja)",
      ],
      ["Rivers", "Other (Rivers)"],
      ["Ogun", "Other (Ogun)"],
      ["Oyo", "Other (Oyo)"],
      ["Edo", "Other (Edo)"],
      ["Delta", "Other (Delta)"],
      ["Other Nigerian states", "Other (Nigeria)"],
    ],
  ],
  [
    "united-states",
    "United States",
    [
      [
        "New York",
        "New York City",
        "Manhattan",
        "Brooklyn",
        "Queens",
        "Bronx",
        "Staten Island",
        "Buffalo",
        "Albany",
        "Rochester",
        "Other (New York)",
      ],
      ["California", "Other (California)"],
      ["Texas", "Other (Texas)"],
      ["Florida", "Other (Florida)"],
      ["Georgia", "Other (Georgia)"],
      ["Maryland", "Other (Maryland)"],
      ["Other US states", "Other (US)"],
    ],
  ],
  [
    "united-kingdom",
    "United Kingdom",
    [
      ["England", "London", "Manchester", "Birmingham", "Liverpool", "Other (England)"],
      ["Scotland", "Edinburgh", "Glasgow", "Aberdeen", "Other (Scotland)"],
      ["Wales", "Cardiff", "Swansea", "Newport", "Other (Wales)"],
      ["Northern Ireland", "Belfast", "Other (Northern Ireland)"],
    ],
  ],
  ["canada", "Canada", [["Ontario", "Other (Ontario)"], ["Quebec", "Other (Quebec)"], ["British Columbia", "Other (British Columbia)"], ["Alberta", "Other (Alberta)"], ["Other Canadian provinces", "Other (Canada)"]]],
  ["ghana", "Ghana", [["Greater Accra", "Other (Greater Accra)"], ["Ashanti", "Other (Ashanti)"], ["Eastern", "Other (Eastern)"], ["Other Ghanaian regions", "Other (Ghana)"]]],
  ["south-africa", "South Africa", [["Gauteng", "Other (Gauteng)"], ["Western Cape", "Other (Western Cape)"], ["KwaZulu-Natal", "Other (KwaZulu-Natal)"], ["Other South African provinces", "Other (South Africa)"]]],
];

function buildLocation(id: string, name: string): Location {
  return { id, name };
}

function buildCountry(id: string, name: string, states: Array<[string, ...string[]]>): Country {
  return {
    id,
    name,
    states: states.map(([stateName, ...areaNames]) => {
      const stateId = `${id}-${slug(stateName)}`;
      return {
        id: stateId,
        name: stateName,
        areas: areaNames.map((areaName) => buildLocation(`${stateId}-${slug(areaName)}`, areaName)),
      };
    }),
  };
}

export const COUNTRIES: Country[] = RAW.map(([id, name, states]) => buildCountry(id, name, states));

/** All areas, flattened across every country and state (for search/filter UIs). */
export const ALL_AREAS: Location[] = COUNTRIES.flatMap((country) =>
  country.states.flatMap((state) => state.areas),
);

function normalize(value: string): string {
  return norm(value);
}

export function getCountry(id: string): Country | undefined {
  const needle = normalize(id);
  return COUNTRIES.find((country) => normalize(country.id) === needle || normalize(country.name) === needle);
}

export function getCountryByName(name: string): Country | undefined {
  return getCountry(name);
}

export function getStates(countryId: string): State[] {
  const country = getCountry(countryId);
  return country ? country.states : [];
}

export function getAreasForState(stateId: string): Location[] {
  for (const country of COUNTRIES) {
    const state = country.states.find((item) => item.id === stateId || normalize(item.id) === normalize(stateId));
    if (state) return state.areas;
  }
  return [];
}

export function getAreaByName(name: string): Location | undefined {
  return ALL_AREAS.find((area) => normalize(area.name) === normalize(name));
}

export function getStateById(stateId: string): State | undefined {
  for (const country of COUNTRIES) {
    const state = country.states.find((item) => item.id === stateId || normalize(item.id) === normalize(stateId));
    if (state) return state;
  }
  return undefined;
}

export function getStateByName(name: string): State | undefined {
  const needle = normalize(name);
  for (const country of COUNTRIES) {
    const state = country.states.find((item) => normalize(item.name) === needle);
    if (state) return state;
  }
  return undefined;
}

export function findCountryByName(name: string): Country | undefined {
  return COUNTRIES.find((country) => normalize(country.name) === normalize(name));
}

export interface ResolvedLocation {
  countryId: string | null;
  countryName: string | null;
  stateId: string | null;
  stateName: string | null;
  city: string | null;
  neighbourhood: string | null;
}

export interface LocationFields {
  area?: string | null;
  country?: string | null;
  state?: string | null;
  city?: string | null;
  neighbourhood?: string | null;
}

export function resolveProfileLocation(profile: LocationFields): ResolvedLocation {
  let countryId: string | null = null;
  let countryName: string | null = null;
  let stateId: string | null = null;
  let stateName: string | null = null;
  let city: string | null = null;
  let neighbourhood: string | null = null;

  if (profile.country) {
    const country = getCountry(profile.country);
    if (country) {
      countryId = country.id;
      countryName = country.name;
      if (profile.state) {
        const state = getStateById(profile.state) ?? country.states.find((item) => normalize(item.name) === normalize(profile.state ?? ""));
        if (state) {
          stateId = state.id;
          stateName = state.name;
          city = profile.city ?? null;
          neighbourhood = profile.neighbourhood ?? null;
        }
      }
    }
  }

  // Fallback for legacy data: only the area name is set.
  if (!countryName) {
    const area = getAreaByName(profile.area ?? "");
    if (area) {
      const country = COUNTRIES.find((item) => item.states.some((state) => state.areas.some((a) => a.id === area.id)));
      if (country) {
        countryId = country.id;
        countryName = country.name;
        const state = country.states.find((item) => item.areas.some((a) => a.id === area.id));
        if (state) {
          stateId = state.id;
          stateName = state.name;
          city = area.name;
          neighbourhood = area.name;
        }
      }
    }
  }

  if (!city && neighbourhood) city = neighbourhood;

  return { countryId, countryName, stateId, stateName, city, neighbourhood };
}

export interface LocationFilter {
  country?: string | null;
  state?: string | null;
  city?: string | null;
  neighbourhood?: string | null;
}

export function matchesLocationFilter(
  profile: LocationFields,
  filter: LocationFilter,
): boolean {
  if (!filter.country && !filter.state && !filter.city && !filter.neighbourhood) return true;
  const resolved = resolveProfileLocation(profile);
  if (filter.country) {
    const country = getCountry(filter.country);
    if (!country || resolved.countryName !== country.name) return false;
  }
  if (filter.state) {
    if (!resolved.stateName || resolved.stateName !== filter.state) return false;
  }
  if (filter.city) {
    if (!resolved.city || resolved.city !== filter.city) return false;
  }
  if (filter.neighbourhood) {
    if (!resolved.neighbourhood || resolved.neighbourhood !== filter.neighbourhood) return false;
  }
  return true;
}
