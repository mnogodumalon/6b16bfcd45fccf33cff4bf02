import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };
/** A geo value as the REST API takes it on WRITE: `info` is required there
 *  (400 illegal_field_value "must contain the key 'info'" without it). A point
 *  nobody named — the device's position, a map click — is named by its
 *  coordinates. Every write path calls this (service, public client); anything
 *  that is not a point passes through untouched. */
export function geoForWire(v: unknown): unknown {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const g = v as { lat?: unknown; long?: unknown; info?: unknown };
  if (typeof g.lat !== 'number' || typeof g.long !== 'number') return v;
  if (typeof g.info === 'string' && g.info.trim()) return v;
  return { ...g, info: `${g.lat.toFixed(5)}, ${g.long.toFixed(5)}` };
}

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Zimmer {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    zimmernummer?: string;
    kategorie?: LookupValue;
    etage?: number;
    anzahl_betten?: number;
    max_personen?: number;
    preis_pro_nacht?: number;
    ausstattung?: LookupValue[];
    beschreibung?: string;
    zimmer_foto?: string;
    verfuegbarkeit?: LookupValue;
  };
}

export interface Zusatzleistungen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    bezeichnung?: string;
    beschreibung?: string;
    preis?: number;
    abrechnungsart?: LookupValue;
  };
}

export interface Buchungen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    gast_vorname?: string;
    gast_nachname?: string;
    gast_email?: string;
    gast_telefon?: string;
    strasse?: string;
    hausnummer?: string;
    plz?: string;
    ort?: string;
    anreise?: string; // Format: YYYY-MM-DD oder ISO String
    abreise?: string; // Format: YYYY-MM-DD oder ISO String
    anzahl_erwachsene?: number;
    anzahl_kinder?: number;
    zimmer?: RecordUrl; // applookup -> URL zu 'Zimmer' Record
    zusatzleistungen?: RecordUrl[];
    wuensche?: string;
    status?: LookupValue;
  };
}

export const APP_IDS = {
  ZIMMER: '6b16bfaa1ac9ffd4ff586b59',
  ZUSATZLEISTUNGEN: '6b16bfb1adfce98467c09872',
  BUCHUNGEN: '6b16bfb3ef5889f2959298db',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'zimmer': {
    kategorie: [{ key: "einzelzimmer", get label() { return lookupLabel('zimmer', 'kategorie', "einzelzimmer") ?? "Einzelzimmer"; } }, { key: "doppelzimmer", get label() { return lookupLabel('zimmer', 'kategorie', "doppelzimmer") ?? "Doppelzimmer"; } }, { key: "familienzimmer", get label() { return lookupLabel('zimmer', 'kategorie', "familienzimmer") ?? "Familienzimmer"; } }, { key: "suite", get label() { return lookupLabel('zimmer', 'kategorie', "suite") ?? "Suite"; } }],
    ausstattung: [{ key: "balkon", get label() { return lookupLabel('zimmer', 'ausstattung', "balkon") ?? "Balkon"; } }, { key: "meerblick", get label() { return lookupLabel('zimmer', 'ausstattung', "meerblick") ?? "Meerblick"; } }, { key: "klimaanlage", get label() { return lookupLabel('zimmer', 'ausstattung', "klimaanlage") ?? "Klimaanlage"; } }, { key: "wlan", get label() { return lookupLabel('zimmer', 'ausstattung', "wlan") ?? "WLAN"; } }, { key: "minibar", get label() { return lookupLabel('zimmer', 'ausstattung', "minibar") ?? "Minibar"; } }, { key: "barrierefrei", get label() { return lookupLabel('zimmer', 'ausstattung', "barrierefrei") ?? "Barrierefrei"; } }],
    verfuegbarkeit: [{ key: "buchbar", get label() { return lookupLabel('zimmer', 'verfuegbarkeit', "buchbar") ?? "Buchbar"; } }, { key: "nicht_buchbar", get label() { return lookupLabel('zimmer', 'verfuegbarkeit', "nicht_buchbar") ?? "Nicht buchbar"; } }, { key: "in_wartung", get label() { return lookupLabel('zimmer', 'verfuegbarkeit', "in_wartung") ?? "In Wartung"; } }],
  },
  'zusatzleistungen': {
    abrechnungsart: [{ key: "pro_nacht", get label() { return lookupLabel('zusatzleistungen', 'abrechnungsart', "pro_nacht") ?? "Pro Nacht"; } }, { key: "pro_person_nacht", get label() { return lookupLabel('zusatzleistungen', 'abrechnungsart', "pro_person_nacht") ?? "Pro Person und Nacht"; } }, { key: "einmalig", get label() { return lookupLabel('zusatzleistungen', 'abrechnungsart', "einmalig") ?? "Einmalig"; } }],
  },
  'buchungen': {
    status: [{ key: "angefragt", get label() { return lookupLabel('buchungen', 'status', "angefragt") ?? "Angefragt"; } }, { key: "bestaetigt", get label() { return lookupLabel('buchungen', 'status', "bestaetigt") ?? "Bestätigt"; } }, { key: "eingecheckt", get label() { return lookupLabel('buchungen', 'status', "eingecheckt") ?? "Eingecheckt"; } }, { key: "ausgecheckt", get label() { return lookupLabel('buchungen', 'status', "ausgecheckt") ?? "Ausgecheckt"; } }, { key: "storniert", get label() { return lookupLabel('buchungen', 'status', "storniert") ?? "Storniert"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'zimmer': {
    'zimmernummer': 'string/text',
    'kategorie': 'lookup/select',
    'etage': 'number',
    'anzahl_betten': 'number',
    'max_personen': 'number',
    'preis_pro_nacht': 'number',
    'ausstattung': 'multiplelookup/checkbox',
    'beschreibung': 'string/textarea',
    'zimmer_foto': 'file',
    'verfuegbarkeit': 'lookup/radio',
  },
  'zusatzleistungen': {
    'bezeichnung': 'string/text',
    'beschreibung': 'string/textarea',
    'preis': 'number',
    'abrechnungsart': 'lookup/radio',
  },
  'buchungen': {
    'gast_vorname': 'string/text',
    'gast_nachname': 'string/text',
    'gast_email': 'string/email',
    'gast_telefon': 'string/tel',
    'strasse': 'string/text',
    'hausnummer': 'string/text',
    'plz': 'string/text',
    'ort': 'string/text',
    'anreise': 'date/date',
    'abreise': 'date/date',
    'anzahl_erwachsene': 'number',
    'anzahl_kinder': 'number',
    'zimmer': 'applookup/select',
    'zusatzleistungen': 'multipleapplookup/select',
    'wuensche': 'string/textarea',
    'status': 'lookup/select',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateZimmer = StripLookup<Zimmer['fields']>;
export type CreateZusatzleistungen = StripLookup<Zusatzleistungen['fields']>;
export type CreateBuchungen = StripLookup<Buchungen['fields']>;