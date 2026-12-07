// Auto-generated. Per-entity form-enhancements config for "Buchungen".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: [{"row": ["gast_vorname", "gast_nachname"], "cols": "1fr 1fr"}, "gast_email", "gast_telefon", {"row": ["anreise", "abreise"], "cols": "1fr 1fr"}, "zimmer", {"row": ["anzahl_erwachsene", "anzahl_kinder"], "cols": "1fr 1fr"}, "zusatzleistungen", "status", {"row": ["strasse", "hausnummer"], "cols": "2fr 1fr"}, {"row": ["plz", "ort"], "cols": "1fr 2fr"}, "wuensche"],
  defaults: {
    'anreise': { kind: 'today' },
    'abreise': { kind: 'todayOffset', days: 3 },
    'anzahl_erwachsene': { kind: 'literal', value: 1 },
    'anzahl_kinder': { kind: 'literal', value: 0 },
  },
  computed: {
    '_buchung_dauer_naechte': { kind: 'dateDiff', from: 'anreise', to: 'abreise', unit: 'days' },
    '_buchung_gesamtpreis': { op: 'mul', left: { kind: 'dateDiff', from: 'anreise', to: 'abreise', unit: 'days' }, right: { kind: 'applookup', ownKey: 'zimmer', lookupKey: 'preis_pro_nacht' } },
  },
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
