import type { Buchungen, Zimmer, Zusatzleistungen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface BuchungenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Buchungen;
  /** N:1-Ziel „Zimmer": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  zimmerList: Zimmer[];
  /** Klick auf die Zimmer-Relation → overlay.push auf dessen Detail. */
  onOpenZimmer?: (record: Zimmer) => void;
  /** N:1-Ziel „Zusatzleistungen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  zusatzleistungenList: Zusatzleistungen[];
  /** Reserviert — Zusatzleistungen ist hier nur über ein Mehrfach-Feld verknüpft (Text-Join, keine Einzel-Relation); Übergabe erlaubt, aber ohne Wirkung. */
  onOpenZusatzleistungen?: (record: Zusatzleistungen) => void;
}

export function BuchungenDetails({
  record,
  zimmerList,
  onOpenZimmer,
  zusatzleistungenList,
}: BuchungenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const zimmerTarget = zimmerList.find(r => r.record_id === extractRecordId(record.fields.zimmer));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('buchungen', 'gast_vorname')} value={record.fields.gast_vorname} format="text" />
        <RecordField label={fieldLabel('buchungen', 'gast_nachname')} value={record.fields.gast_nachname} format="text" />
        <RecordField label={fieldLabel('buchungen', 'gast_email')} value={record.fields.gast_email} format="email" />
        <RecordField label={fieldLabel('buchungen', 'gast_telefon')} value={record.fields.gast_telefon} format="text" />
        <RecordField label={fieldLabel('buchungen', 'strasse')} value={record.fields.strasse} format="text" />
        <RecordField label={fieldLabel('buchungen', 'hausnummer')} value={record.fields.hausnummer} format="text" />
        <RecordField label={fieldLabel('buchungen', 'plz')} value={record.fields.plz} format="text" />
        <RecordField label={fieldLabel('buchungen', 'ort')} value={record.fields.ort} format="text" />
        <RecordField label={fieldLabel('buchungen', 'anreise')} value={record.fields.anreise} format="date" />
        <RecordField label={fieldLabel('buchungen', 'abreise')} value={record.fields.abreise} format="date" />
        <RecordField label={fieldLabel('buchungen', 'anzahl_erwachsene')} value={record.fields.anzahl_erwachsene} format="text" />
        <RecordField label={fieldLabel('buchungen', 'anzahl_kinder')} value={record.fields.anzahl_kinder} format="text" />
        <RecordField label={fieldLabel('buchungen', 'zusatzleistungen')} value={Array.isArray(record.fields.zusatzleistungen) ? record.fields.zusatzleistungen.map((u: unknown) => zusatzleistungenList.find(t => t.record_id === extractRecordId(u))?.fields.bezeichnung ?? '—').join(', ') : null} format="text" />
        <RecordField label={fieldLabel('buchungen', 'wuensche')} value={record.fields.wuensche} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('buchungen', 'status')} value={record.fields.status} format="pill" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={1}>
        <RecordRelation
          label={fieldLabel('buchungen', 'zimmer')}
          name={zimmerTarget ? (displayNameOf('zimmer', zimmerTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={undefined}
          onClick={zimmerTarget && onOpenZimmer ? () => onOpenZimmer!(zimmerTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.BUCHUNGEN} recordId={record.record_id} readOnly={!perms.canWrite('buchungen')} />
    </>
  );
}
