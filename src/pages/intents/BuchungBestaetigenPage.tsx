/**
 * Buchung bestätigen — 3-Schritt-Wizard für die Rezeption.
 * Steps: 1) Offene Anfrage wählen → 2) Zimmer, Zeitraum und Gästezahl prüfen (Doppelbelegung) → 3) Bestätigen / Stornieren.
 * Reads: buchungen (Auswahl, Belegung des Zimmers). Writes: buchungen (status → bestaetigt / storniert via Hook).
 * Composes: IntentWizardShell, EntitySelectStep, StepNav, SummaryStep, SuccessStep.
 */
import { useRef, useState } from 'react';
import { format, parseISO, differenceInCalendarDays } from 'date-fns';
import { IconAlertTriangle, IconCircleCheck, IconBed, IconCalendar, IconUsers } from '@tabler/icons-react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldDate, fieldNumber, fieldRef, fieldLookup, refFilter, useOccupancy } from '@/lib/journey';
import type { JourneyRecord } from '@/lib/journey';
import { useBuchungBestaetigenFlow } from '@/lib/journey/flows/BuchungBestaetigen';
import { tx } from '@/i18n';

const FREE_STATUS = ['storniert', 'ausgecheckt'];

function overlaps(a: JourneyRecord, b: JourneyRecord): boolean {
  const aFrom = fieldDate(a, 'anreise');
  const aTo = fieldDate(a, 'abreise');
  const bFrom = fieldDate(b, 'anreise');
  const bTo = fieldDate(b, 'abreise');
  if (!aFrom || !aTo || !bFrom || !bTo) return false;
  return aFrom < bTo && bFrom < aTo;
}

function isTaken(r: JourneyRecord): boolean {
  return !FREE_STATUS.includes(fieldLookup(r, 'status')?.key ?? '');
}

function day(iso: string | null): string {
  return iso ? format(parseISO(iso), 'dd.MM.yyyy') : '—';
}

export default function BuchungBestaetigenPage() {
  const [step, setStep] = useState(1);
  const pickedRef = useRef<string | null>(null);

  const flow = useBuchungBestaetigenFlow({
    steps: { buchungen: 1 },
    items: {
      buchungen: (r, ctx) => ({
        id: r.id,
        title: `${fieldText(r, 'gast_vorname')} ${fieldText(r, 'gast_nachname')}`.trim(),
        subtitle: tx`${day(fieldDate(r, 'anreise'))} – ${day(fieldDate(r, 'abreise'))} · ${ctx.ref('zimmer') ?? tx('ohne Zimmer')}`,
      }),
    },
    check: async ctx => {
      const id = pickedRef.current;
      if (!id) return null;
      const own = await ctx.port.get('buchungen', id);
      const roomId = own ? fieldRef(own, 'zimmer') : null;
      if (!own || !roomId) return null;
      const others = await ctx.port.list('buchungen', { filter: refFilter('zimmer', roomId) });
      const clash = others.some(o => o.id !== id && isTaken(o) && overlaps(own, o));
      return clash ? tx('Das Zimmer ist im gewählten Zeitraum schon belegt.') : null;
    },
  });

  const pick = flow.pick('buchungen');
  const selectedId = (pick as { selectedId?: string | null }).selectedId ?? null;
  pickedRef.current = selectedId;
  const booking = selectedId ? flow.picks.buchungen.recordOf(selectedId) : undefined;
  const roomId = booking ? fieldRef(booking, 'zimmer') : null;
  const occupancy = useOccupancy(flow.port, 'buchungen', { resource: roomId });

  const conflicts = booking && roomId
    ? occupancy.records.filter(o => o.id !== booking.id && fieldRef(o, 'zimmer') === roomId && isTaken(o) && overlaps(booking, o))
    : [];

  const nights = booking
    ? Math.max(0, differenceInCalendarDays(parseISO(fieldDate(booking, 'abreise') ?? ''), parseISO(fieldDate(booking, 'anreise') ?? '')))
    : 0;
  const adults = booking ? fieldNumber(booking, 'anzahl_erwachsene') ?? 0 : 0;
  const kids = booking ? fieldNumber(booking, 'anzahl_kinder') ?? 0 : 0;
  const roomName = booking ? flow.picks.buchungen.refLabel(booking, 'zimmer') : undefined;

  return (
    <IntentWizardShell
      title={tx('Buchung bestätigen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Offene Anfrage prüfen und bestätigen — ohne Doppelbelegung.'),
        needs: [tx('Name oder E-Mail des Gasts')],
      }}
    >
      <WizardStep label={tx('Anfrage')} description={tx('Welche offene Anfrage möchtest du bearbeiten?')}>
        <EntitySelectStep
          {...flow.picks.buchungen.select}
          {...pick}
          searchPlaceholder={tx('Name oder E-Mail suchen …')}
        />
      </WizardStep>

      <WizardStep label={tx('Prüfen')} heading={tx('Zimmer und Zeitraum prüfen')} description={tx('Stimmen Zimmer, Zeitraum und Gästezahl?')} needs={['buchungen']}>
        {booking ? (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-card p-4 overflow-hidden">
                <IconBed size={18} className="text-muted-foreground" />
                <p className="mt-2 text-xs text-muted-foreground">{tx('Zimmer')}</p>
                <p className="font-medium truncate">{roomName ?? tx('Kein Zimmer')}</p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4 overflow-hidden">
                <IconCalendar size={18} className="text-muted-foreground" />
                <p className="mt-2 text-xs text-muted-foreground">{tx('Zeitraum')}</p>
                <p className="font-medium">{day(fieldDate(booking, 'anreise'))} – {day(fieldDate(booking, 'abreise'))}</p>
                <p className="text-xs text-muted-foreground">{tx`${nights} Nächte`}</p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4 overflow-hidden">
                <IconUsers size={18} className="text-muted-foreground" />
                <p className="mt-2 text-xs text-muted-foreground">{tx('Gäste')}</p>
                <p className="font-medium">{tx`${adults} Erwachsene`}</p>
                <p className="text-xs text-muted-foreground">{tx`${kids} Kinder`}</p>
              </div>
            </div>

            {occupancy.loading ? (
              <p className="text-sm text-muted-foreground">{tx('Belegung wird geprüft …')}</p>
            ) : conflicts.length > 0 ? (
              <div className="flex gap-3 rounded-xl bg-red-100 p-4 text-red-700">
                <IconAlertTriangle size={20} className="shrink-0" />
                <div className="min-w-0">
                  <p className="font-medium">{tx('Das Zimmer ist im gewählten Zeitraum schon belegt.')}</p>
                  <ul className="mt-1 text-sm">
                    {conflicts.map(c => (
                      <li key={c.id} className="truncate">
                        {`${fieldText(c, 'gast_vorname')} ${fieldText(c, 'gast_nachname')}`.trim()} · {day(fieldDate(c, 'anreise'))} – {day(fieldDate(c, 'abreise'))}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-xl bg-green-100 p-4 text-green-700">
                <IconCircleCheck size={20} className="shrink-0" />
                <p className="font-medium">{tx('Das Zimmer ist im Zeitraum frei.')}</p>
              </div>
            )}

            <StepNav
              onBack={() => setStep(1)}
              onNext={() => (conflicts.length > 0 ? tx('Das Zimmer ist im gewählten Zeitraum schon belegt.') : true)}
              nextStepLabel={tx('Bestätigen')}
            />
          </div>
        ) : (
          <StepNav onBack={() => setStep(1)} nextDisabled>
            {tx('Dieser Schritt braucht die Auswahl aus Schritt 1.')}
          </StepNav>
        )}
      </WizardStep>

      <WizardStep label={tx('Bestätigen')} description={tx('Anfrage bestätigen oder stornieren.')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            variants={flow.actions}
            whatHappensNext={tx('Der Status der Buchung wird aktualisiert. Danach kann der Gast eingecheckt werden.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          next={[
            { label: tx('Gast einchecken'), href: '#/intents/gast-einchecken' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
