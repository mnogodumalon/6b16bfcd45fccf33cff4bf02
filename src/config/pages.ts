/**
 * pages — the plan's DESIGNED public pages as data: ONE spec per page (`orchestrator/pagespec.py`), generated
 * from plan + structure. Its parts are in the plural (sources with their role, creates, selections,
 * counters, previews, extras); `src/config/entries.ts` and `src/config/lists.ts` are VIEWS of it.
 */
import type { PageSpec } from '@/lib/journey/pageSpec';

/** slug → the page's spec. Empty when the plan has no designed page shape. */
export const PAGES: Record<string, PageSpec> = {
  "zimmer-buchen": {
    "slug": "zimmer-buchen",
    "shape": "entry",
    "frame": {
      "link": null
    },
    "sources": [
      {
        "role": "subject",
        "entity": "zimmer",
        "parentRef": null,
        "mode": "all",
        "conditions": [
          {
            "field": "verfuegbarkeit",
            "value": "buchbar"
          }
        ],
        "maxRecords": null,
        "title": "zimmernummer",
        "body": [
          "kategorie",
          "anzahl_betten",
          "max_personen",
          "preis_pro_nacht",
          "beschreibung"
        ],
        "scopedByDoor": false
      },
      {
        "role": "choices",
        "key": "zusatzleistungen",
        "entity": "zusatzleistungen",
        "title": "bezeichnung"
      }
    ],
    "creates": [
      {
        "role": "main",
        "entity": "buchungen",
        "fields": [
          {
            "key": "gast_vorname",
            "required": true
          },
          {
            "key": "gast_nachname",
            "required": true
          },
          {
            "key": "gast_email",
            "required": true
          },
          {
            "key": "gast_telefon",
            "required": false
          },
          {
            "key": "strasse",
            "required": false
          },
          {
            "key": "hausnummer",
            "required": false
          },
          {
            "key": "plz",
            "required": false
          },
          {
            "key": "ort",
            "required": false
          },
          {
            "key": "anreise",
            "required": true
          },
          {
            "key": "abreise",
            "required": true
          },
          {
            "key": "anzahl_erwachsene",
            "required": true
          },
          {
            "key": "anzahl_kinder",
            "required": false
          },
          {
            "key": "zusatzleistungen",
            "required": false
          },
          {
            "key": "wuensche",
            "required": false
          }
        ],
        "systemFields": [],
        "deviceFields": [],
        "keyField": null,
        "linkRef": null,
        "shownRef": "zimmer"
      }
    ],
    "selections": [
      {
        "kind": "one",
        "field": "zimmer",
        "source": "zimmer"
      },
      {
        "kind": "several",
        "field": "zusatzleistungen",
        "source": "zusatzleistungen"
      }
    ],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {
      "zimmer": [
        "verfuegbarkeit"
      ],
      "zusatzleistungen": [
        "bezeichnung"
      ]
    },
    "choices": [
      {
        "id": "booking",
        "on": {
          "part": "main",
          "field": null
        },
        "source": {
          "kind": "period",
          "from": "anreise",
          "to": "abreise",
          "unit": "night"
        },
        "taken": {
          "entity": "buchungen",
          "per": "zimmer",
          "keys": [],
          "period": {
            "from": "anreise",
            "to": "abreise"
          },
          "free": {
            "statusField": "status",
            "freeKeys": [
              "storniert",
              "ausgecheckt"
            ]
          },
          "skip": null
        },
        "max": {
          "each": 1,
          "stock": null,
          "perSend": null
        }
      }
    ]
  }
};
