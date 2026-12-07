// Auto-generated. Per-entity form-enhancements config for "Zimmer".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: [{"row": ["zimmernummer", "kategorie"], "cols": "1fr 2fr"}, {"row": ["etage", "anzahl_betten"], "cols": "1fr 1fr"}, {"row": ["max_personen", "preis_pro_nacht"], "cols": "1fr 1fr"}, "verfuegbarkeit", "ausstattung", "beschreibung"],
  defaults: {
    'verfuegbarkeit': { kind: 'lookup', key: 'buchbar', label: 'Buchbar' },
  },
  computed: {},
  numberFields: {
    'etage': { allowNegative: true },
  },
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
