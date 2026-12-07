/**
 * Gast auschecken — 2-Schritt-Wizard.
 * Steps: 1) Eingecheckte Buchung auswählen → 2) Prüfen & auschecken.
 * Reads: buchungen (nur Status eingecheckt). Writes: buchungen (status = ausgecheckt, über useGastAuscheckenFlow).
 * Composes: IntentWizardShell, EntitySelectStep, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldDate } from '@/lib/journey';
import { useGastAuscheckenFlow } from '@/lib/journey/flows/GastAuschecken';
import { tx } from '@/i18n';

export default function GastAuscheckenPage() {
  const [step, setStep] = useState(1);
  const flow = useGastAuscheckenFlow({
    steps: { buchungen: 1 },
    items: {
      buchungen: (b, ctx) => {
        const abreise = fieldDate(b, 'abreise');
        const name = `${fieldText(b, 'gast_vorname')} ${fieldText(b, 'gast_nachname')}`.trim();
        const zimmer = ctx.ref('zimmer');
        const abreiseText = abreise ? format(parseISO(abreise), 'dd.MM.yyyy') : '';
        return {
          id: b.id,
          title: name || tx('Ohne Namen'),
          subtitle: [zimmer ? tx`Zimmer ${zimmer}` : '', abreiseText ? tx`Abreise ${abreiseText}` : '']
            .filter(Boolean)
            .join(' · '),
        };
      },
    },
  });

  const pick = flow.pick('buchungen');

  return (
    <IntentWizardShell
      title={tx('Gast auschecken')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Eingecheckten Gast bei Abreise auschecken.'),
        needs: [tx('Name des Gasts oder Zimmernummer')],
      }}
    >
      <WizardStep label={tx('Buchung')} heading={tx('Eingecheckte Buchung auswählen')} description={tx('Welcher Gast reist ab?')}>
        <EntitySelectStep
          {...flow.picks.buchungen.select}
          {...pick}
          avatar="initials"
          create={false}
          searchPlaceholder={tx('Vor- oder Nachname …')}
          emptyText={tx('Aktuell ist kein Gast eingecheckt.')}
        />
      </WizardStep>
      <WizardStep label={tx('Auschecken')} description={tx('Angaben prüfen und den Gast auschecken.')}>
        {!pick.selectedId ? (
          <StepNav onBack={() => setStep(1)} nextDisabled>
            {tx('Dieser Schritt braucht die Auswahl aus Schritt 1.')}
          </StepNav>
        ) : (
          !flow.submit.done && (
            <SummaryStep
              forms={flow.formList}
              submit={flow.submit}
              confirmLabel={tx('Gast auschecken')}
              items={[{ key: 'status', label: tx('Neuer Status'), value: tx('Ausgecheckt') }]}
              whatHappensNext={tx('Die Buchung wird als ausgecheckt markiert.')}
            />
          )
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
            { label: tx('Weiteren Gast auschecken') },
            { label: tx('Gast einchecken'), href: '#/intents/gast-einchecken' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ].filter(a => a.href)}
          whatHappensNext={tx('Der Gast ist ausgecheckt. Das Zimmer ist wieder frei.')}
        />
      )}
    </IntentWizardShell>
  );
}
