/**
 * Gast einchecken — 3-Schritt-Wizard.
 * Steps: 1) Bestätigte Buchung mit Anreise heute wählen → 2) Gastdaten und Zimmer prüfen → 3) Einchecken (Prüfen & bestätigen).
 * Reads: buchungen (Gast, Zeitraum, Zimmer, Status). Writes: buchungen (status = eingecheckt, via useGastEincheckenFlow).
 * Composes: IntentWizardShell, EntitySelectStep, StepNav, SummaryStep, SuccessStep, StatusBadge.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { StatusBadge } from '@/components/blocks/StatusBadge';
import { fieldText, fieldDate, fieldLookup } from '@/lib/journey';
import { useGastEincheckenFlow } from '@/lib/journey/flows/GastEinchecken';
import { tx } from '@/i18n';

export default function GastEincheckenPage() {
  const [step, setStep] = useState(1);
  const flow = useGastEincheckenFlow({
    steps: { buchungen: 1 },
    items: {
      buchungen: (b, ctx) => ({
        id: b.id,
        title: `${fieldText(b, 'gast_vorname')} ${fieldText(b, 'gast_nachname')}`.trim(),
        subtitle: [ctx.ref('zimmer'), `${fieldDate(b, 'anreise') ?? ''} – ${fieldDate(b, 'abreise') ?? ''}`]
          .filter(Boolean)
          .join(' · '),
      }),
    },
  });

  const pick = flow.pick('buchungen');
  const record = pick.selectedId ? flow.picks.buchungen.recordOf(pick.selectedId) : undefined;
  const zimmer = record ? flow.picks.buchungen.refLabel(record, 'zimmer') : undefined;
  const status = record ? fieldLookup(record, 'status') : null;

  const rows: { label: string; value: string }[] = record
    ? [
        { label: tx('Gast'), value: `${fieldText(record, 'gast_vorname')} ${fieldText(record, 'gast_nachname')}`.trim() },
        { label: tx('E-Mail'), value: fieldText(record, 'gast_email') || '—' },
        { label: tx('Telefon'), value: fieldText(record, 'gast_telefon') || '—' },
        { label: tx('Anreise'), value: fieldDate(record, 'anreise') ?? '—' },
        { label: tx('Abreise'), value: fieldDate(record, 'abreise') ?? '—' },
        { label: tx('Zimmer'), value: zimmer ?? '—' },
      ]
    : [];

  return (
    <IntentWizardShell
      title={tx('Gast einchecken')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Gast mit bestätigter Buchung bei Anreise einchecken.'),
        needs: [tx('Name des Gastes')],
      }}
    >
      <WizardStep label={tx('Buchung')} description={tx('Wähle die bestätigte Buchung des Gastes, der gerade anreist.')}>
        <EntitySelectStep
          {...flow.picks.buchungen.select}
          {...pick}
          searchPlaceholder={tx('Vor- oder Nachname …')}
          emptyText={tx('Keine bestätigte Buchung gefunden. Bestätige die Buchung zuerst.')}
        />
      </WizardStep>

      <WizardStep label={tx('Prüfen')} heading={tx('Gastdaten und Zimmer prüfen')} description={tx('Stimmen Name, Zeitraum und Zimmer mit dem Gast vor dir überein?')}>
        {record ? (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              <dl className="divide-y divide-border">
                {rows.map(r => (
                  <div key={r.label} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                    <dt className="text-sm text-muted-foreground">{r.label}</dt>
                    <dd className="min-w-0 truncate text-sm font-medium text-foreground">{r.value}</dd>
                  </div>
                ))}
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                  <dt className="text-sm text-muted-foreground">{tx('Aktueller Status')}</dt>
                  <dd>
                    <StatusBadge statusKey={status?.key} label={status?.label} />
                  </dd>
                </div>
              </dl>
            </div>
            <StepNav onBack={() => setStep(1)} onNext={() => flow.validateStep(2)} nextStepLabel={tx('Einchecken')} />
          </div>
        ) : (
          <StepNav onBack={() => setStep(1)} nextDisabled>
            {tx('Dieser Schritt braucht die Auswahl aus Schritt 1.')}
          </StepNav>
        )}
      </WizardStep>

      <WizardStep label={tx('Einchecken')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            confirmLabel={tx('Gast einchecken')}
            items={[{ key: 'neuer-status', label: tx('Neuer Status'), value: tx('Eingecheckt') }]}
            whatHappensNext={tx('Die Buchung wechselt auf „Eingecheckt“. Das Zimmer gilt ab jetzt als belegt.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          actions={{ copy: false, print: false }}
          next={[
            { label: tx('Gast auschecken'), href: '#/intents/gast-auschecken' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
          whatHappensNext={tx('Beim Abreisetag kannst du den Gast über „Gast auschecken“ abmelden.')}
        />
      )}
    </IntentWizardShell>
  );
}
