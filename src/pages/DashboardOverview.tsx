import { useMemo, useState } from 'react';
import { format, addDays } from 'date-fns';
import { IconBellRinging, IconPlus, IconLogin, IconLogout, IconBed, IconKey } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { flowActionFor, countOf } from '@/config/plan';
import type { EnrichedBuchungen } from '@/types/enriched';
import { LOOKUP_OPTIONS } from '@/types/app';
import { lookupKey, formatDate } from '@/lib/formatters';
import { tx, appLabel } from '@/i18n';
import { useClock, gruss, namen, undoToast } from '@/lib/polish';
import { Button } from '@/components/ui/button';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { HeroBanner } from '@/components/HeroBanner';
import { KanbanWidget, type KanbanCard, type KanbanColumn, type KanbanTone } from '@/components/widgets/KanbanWidget';

type Filter = 'all' | 'anreise' | 'abreise' | 'imhaus';

const NEXT_STEP: Record<string, string> = {
  angefragt: 'bestaetigt',
  bestaetigt: 'eingecheckt',
  eingecheckt: 'ausgecheckt',
};

function toneFor(status: string): KanbanTone {
  if (status === 'angefragt') return 'warning';
  if (status === 'bestaetigt') return 'primary';
  if (status === 'eingecheckt') return 'success';
  return 'default';
}

function guestName(b: EnrichedBuchungen): string {
  const n = [b.fields.gast_vorname, b.fields.gast_nachname].filter(Boolean).join(' ');
  return n || tx('Ohne Namen');
}

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { zimmer } = data;
  const crud = useEntityCrud(data, {
    footer: (top) => {
      if (top.type !== 'buchungen') return undefined;
      const rec = top.record as EnrichedBuchungen;
      return actionFor(rec) ?? undefined;
    },
  });
  const buchungen = crud.enriched.buchungen;
  const clock = useClock();
  const [filter, setFilter] = useState<Filter>('all');

  const today = format(clock, 'yyyy-MM-dd');
  const inWeek = format(addDays(clock, 7), 'yyyy-MM-dd');
  const statusOf = (b: EnrichedBuchungen) => lookupKey(b.fields.status) ?? '';
  const dayOf = (v?: string) => (v ?? '').slice(0, 10);

  // ONE shared advance helper — the flow owns the status write
  function actionFor(b: EnrichedBuchungen): { label: string; onClick: () => void } | null {
    const next = NEXT_STEP[statusOf(b)];
    if (!next) return null;
    const go = flowActionFor('buchungen', 'status', b.record_id, next);
    if (!go) return null;
    const label = next === 'bestaetigt' ? tx('Bestätigen') : next === 'eingecheckt' ? tx('Einchecken') : tx('Auschecken');
    return { label, onClick: go };
  }

  const angefragt = useMemo(() => buchungen.filter(b => statusOf(b) === 'angefragt')
    .sort((a, b) => dayOf(a.fields.anreise).localeCompare(dayOf(b.fields.anreise))), [buchungen]);
  const anreisen = useMemo(() => buchungen.filter(b => statusOf(b) === 'bestaetigt' && dayOf(b.fields.anreise) <= inWeek)
    .sort((a, b) => dayOf(a.fields.anreise).localeCompare(dayOf(b.fields.anreise))), [buchungen, inWeek]);
  const anreisenHeute = anreisen.filter(b => dayOf(b.fields.anreise) <= today);
  const imHaus = useMemo(() => buchungen.filter(b => statusOf(b) === 'eingecheckt'), [buchungen]);
  const abreisen = useMemo(() => imHaus.filter(b => dayOf(b.fields.abreise) <= today)
    .sort((a, b) => dayOf(a.fields.abreise).localeCompare(dayOf(b.fields.abreise))), [imHaus, today]);
  const buchbar = zimmer.filter(z => lookupKey(z.fields.verfuegbarkeit) === 'buchbar').length;

  const shown = useMemo(() => buchungen.filter(b => {
    if (filter === 'anreise') return statusOf(b) === 'bestaetigt' && dayOf(b.fields.anreise) <= today;
    if (filter === 'abreise') return statusOf(b) === 'eingecheckt' && dayOf(b.fields.abreise) <= today;
    if (filter === 'imhaus') return statusOf(b) === 'eingecheckt';
    return true;
  }), [buchungen, filter, today]);

  const columns: KanbanColumn[] = (LOOKUP_OPTIONS['buchungen']?.['status'] ?? []).map(o => ({ key: o.key, label: o.label }));
  const cards: KanbanCard[] = shown
    .sort((a, b) => dayOf(a.fields.anreise).localeCompare(dayOf(b.fields.anreise)))
    .map(b => {
      const s = statusOf(b) || 'angefragt';
      return {
        id: `buchung:${b.record_id}`,
        column: s,
        title: guestName(b),
        subtitle: `${b.zimmerName ? b.zimmerName + ' · ' : ''}${formatDate(b.fields.anreise)} → ${formatDate(b.fields.abreise)}`,
        tone: toneFor(s),
      };
    });

  const openById = (id: string) => {
    const r = buchungen.find(x => x.record_id === id);
    if (r) crud.buchungen.openDetail(r);
  };

  const rowItems = (list: EnrichedBuchungen[], dateField: 'anreise' | 'abreise') => list.map(b => {
    const act = actionFor(b);
    return {
      id: b.record_id,
      title: guestName(b),
      secondLine: (
        <>
          <span className="font-medium text-primary">{formatDate(b.fields[dateField])}</span>
          <span className="text-muted-foreground"> · {b.zimmerName || tx('Kein Zimmer')}</span>
        </>
      ),
      action: act ?? undefined,
    };
  });

  const context = angefragt.length > 0
    ? tx`${namen(angefragt.map(b => b.fields.gast_nachname ?? ''))} wartet auf Bestätigung.`
    : anreisenHeute.length > 0
      ? tx`Heute reisen an: ${namen(anreisenHeute.map(b => b.fields.gast_nachname ?? ''))}.`
      : abreisen.length > 0
        ? tx`Heute reisen ab: ${namen(abreisen.map(b => b.fields.gast_nachname ?? ''))}.`
        : imHaus.length > 0
          ? tx`Im Haus: ${namen(imHaus.map(b => b.fields.gast_nachname ?? ''))}.`
          : tx`Ruhiger Tag — keine offenen Vorgänge.`;

  const firstAngefragt = angefragt[0];
  const heroAction = firstAngefragt ? actionFor(firstAngefragt) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
          <p className="text-sm text-muted-foreground">{context}</p>
        </div>
        {crud.buchungen.canWrite && (
          <Button onClick={() => crud.buchungen.openCreate({ status: 'angefragt' })}>
            <IconPlus size={16} className="shrink-0" />
            {tx('Neue Buchung')}
          </Button>
        )}
      </div>

      <DashboardGrid
        variant="wide"
        hero={firstAngefragt ? (
          <HeroBanner
            icon={<IconBellRinging size={18} />}
            action={heroAction ?? { label: tx('Anfrage ansehen'), onClick: () => crud.buchungen.openDetail(firstAngefragt) }}
          >
            <b>{countOf('buchungen', angefragt.length, appLabel('buchungen'))}</b>{' '}
            {tx`offen — zuerst: ${guestName(firstAngefragt)}, Anreise ${formatDate(firstAngefragt.fields.anreise)}.`}
          </HeroBanner>
        ) : undefined}
        kpis={
          <StatStrip>
            <StatStripItem
              title={tx('Anreisen heute')} value={anreisenHeute.length}
              icon={<IconLogin size={18} className="text-muted-foreground" />}
              tone={anreisenHeute.length > 0 ? 'primary' : 'default'}
              onClick={() => setFilter(f => f === 'anreise' ? 'all' : 'anreise')} active={filter === 'anreise'}
            />
            <StatStripItem
              title={tx('Abreisen heute')} value={abreisen.length}
              icon={<IconLogout size={18} className="text-muted-foreground" />}
              tone={abreisen.length > 0 ? 'warning' : 'default'}
              onClick={() => setFilter(f => f === 'abreise' ? 'all' : 'abreise')} active={filter === 'abreise'}
            />
            <StatStripItem
              title={tx('Im Haus')} value={imHaus.length}
              icon={<IconKey size={18} className="text-muted-foreground" />}
              onClick={() => setFilter(f => f === 'imhaus' ? 'all' : 'imhaus')} active={filter === 'imhaus'}
            />
            <StatStripItem
              title={tx('Zimmer buchbar')} value={`${buchbar} / ${zimmer.length}`}
              icon={<IconBed size={18} className="text-muted-foreground" />}
            />
          </StatStrip>
        }
        primary={
          <KanbanWidget
            cards={cards}
            columns={columns}
            defaultCollapsed={['ausgecheckt', 'storniert']}
            onCardClick={card => openById(card.id.split(':')[1] ?? '')}
            onCardMove={(cardId, col) => {
              const id = cardId.split(':')[1] ?? '';
              const go = flowActionFor('buchungen', 'status', id, col);
              if (go) { go(); undoToast(tx('Ablauf geöffnet')); return; }
              return tx('Dieser Statuswechsel ist hier nicht möglich — bitte die Buchung öffnen.');
            }}
            onAddCard={crud.buchungen.canWrite ? (col => crud.buchungen.openCreate({ status: col })) : undefined}
          />
        }
        aside={
          <>
            <WorkList
              title={tx('Anreisen — nächste 7 Tage')}
              items={rowItems(anreisen, 'anreise')}
              onItemClick={openById}
              max={5}
              empty={{ text: tx('Keine bestätigten Anreisen in den nächsten 7 Tagen.') }}
            />
            <WorkList
              title={tx('Abreisen heute')}
              items={rowItems(abreisen, 'abreise')}
              onItemClick={openById}
              max={5}
              empty={{ text: imHaus.length > 0 ? tx`Heute keine Abreise — ${imHaus.length} Gäste im Haus.` : tx('Aktuell sind keine Gäste eingecheckt.') }}
            />
          </>
        }
      />
      {crud.surfaces}
    </div>
  );
}
