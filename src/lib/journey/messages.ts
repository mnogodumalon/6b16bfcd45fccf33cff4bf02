/**
 * Required-field messages — WRITTEN BY THE BUILD AGENT, never by a heuristic.
 *
 * The layer knows two things about an empty required field: that it is
 * required and what its label is. Out of that it can only say „„Anreise" ist
 * ein Pflichtfeld". What the person should do instead („Bitte einen Gast
 * auswählen.") is meaning, and meaning is the agent's: the Phase-2 orchestrator
 * writes one short instruction per required field — what is needed, not why — to
 * `.intents-staging/messages.json`, the integration step validates it against
 * the app metadata and renders it into the block below. Scaffold updates keep
 * the block. Do not edit outside the markers.
 *
 * Every door reads this and nothing else: `useStepForm` (flows and public
 * pages), the generated {Entity}Dialog and the public form's server-error line.
 * A field without a sentence falls back to the label sentence — never to a
 * bare „Dieses Feld ist erforderlich".
 *
 * Required fields per entity (from the base view):
 *   - zimmer: zimmernummer (Zimmernummer), kategorie (Zimmerkategorie), max_personen (Maximale Personenzahl), preis_pro_nacht (Preis pro Nacht in Euro)
 *   - zusatzleistungen: bezeichnung (Bezeichnung), preis (Preis in Euro), abrechnungsart (Abrechnungsart)
 *   - buchungen: gast_vorname (Vorname), gast_nachname (Nachname), gast_email (E-Mail), anreise (Anreise), abreise (Abreise), anzahl_erwachsene (Anzahl Erwachsene), zimmer (Zimmer)
 */
import { t, tx } from '@/i18n';
import { labelOf, type EntityKey } from './rules';

/** The writable fields of each entity — the keys a message may address (generated). */
export interface MessageFields {
  "zimmer": "zimmernummer" | "kategorie" | "etage" | "anzahl_betten" | "max_personen" | "preis_pro_nacht" | "ausstattung" | "beschreibung" | "zimmer_foto" | "verfuegbarkeit";
  "zusatzleistungen": "bezeichnung" | "beschreibung" | "preis" | "abrechnungsart";
  "buchungen": "gast_vorname" | "gast_nachname" | "gast_email" | "gast_telefon" | "strasse" | "hausnummer" | "plz" | "ort" | "anreise" | "abreise" | "anzahl_erwachsene" | "anzahl_kinder" | "zimmer" | "zusatzleistungen" | "wuensche" | "status";
}
export type MessageFieldKey<E extends EntityKey> = E extends keyof MessageFields ? MessageFields[E] : never;

export const REQUIRED_MESSAGES: { [E in EntityKey]?: Partial<Record<MessageFieldKey<E>, string>> } = {
  // <custom:messages>
  zimmer: { zimmernummer: "Bitte die Zimmernummer eingeben.", kategorie: "Bitte eine Zimmerkategorie wählen.", max_personen: "Bitte die maximale Personenzahl eingeben.", preis_pro_nacht: "Bitte den Preis pro Nacht eingeben." },
  zusatzleistungen: { bezeichnung: "Bitte eine Bezeichnung eingeben.", preis: "Bitte den Preis eingeben.", abrechnungsart: "Bitte eine Abrechnungsart wählen." },
  buchungen: { gast_vorname: "Bitte den Vornamen eingeben.", gast_nachname: "Bitte den Nachnamen eingeben.", gast_email: "Bitte die E-Mail-Adresse eingeben.", anreise: "Bitte das Anreisedatum wählen.", abreise: "Bitte das Abreisedatum wählen.", anzahl_erwachsene: "Bitte die Zahl der Erwachsenen eingeben.", zimmer: "Bitte ein Zimmer wählen." },
  // </custom:messages>
};

/** The sentence shown when `key` of `entity` is required and empty — the
 *  agent's own text (translated at runtime like every page string), else the
 *  label sentence. Call it while rendering, not at module scope. */
export function requiredMessage(entity: EntityKey, key: string): string {
  const own = (REQUIRED_MESSAGES as Record<string, Record<string, string | undefined> | undefined>)[entity]?.[key];
  if (own && own.trim()) return tx(own);
  return t('v_required', { label: labelOf(entity, key) });
}

/** True when the agent wrote a sentence for the field. */
export function hasOwnMessage(entity: EntityKey, key: string): boolean {
  const own = (REQUIRED_MESSAGES as Record<string, Record<string, string | undefined> | undefined>)[entity]?.[key];
  return Boolean(own && own.trim());
}
