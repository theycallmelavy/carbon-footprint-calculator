import { ChevronDown, ChevronUp, ClipboardList } from 'lucide-react';
import { useState } from 'react';
import { SAMPLE_PERSONAS } from '../lib/carbonModel';

interface PrepChecklistProps {
  activePersonaId: 'wa-baseline' | 'us-commuter' | null;
  onLoadPersona: (id: 'wa-baseline' | 'us-commuter') => void;
}

const CHECKLIST_ITEMS = [
  {
    label: 'Electric bill',
    detail: 'Monthly kWh + utility green power or solar % (fallback: US avg ~880 kWh/mo).',
  },
  {
    label: 'Gas & heating bill',
    detail: 'Monthly natural gas therms (fallback: 0 if all-electric).',
  },
  {
    label: 'Driving & transit',
    detail: 'Average weekly personal driving miles and weekly public transit miles.',
  },
  {
    label: 'Flights (past 12 mo)',
    detail: 'Round-trips under 3 hours vs. 3+ hours.',
  },
  {
    label: 'Diet & shopping',
    detail: 'General diet tier, food waste habit, quarterly clothing items, and plastic habit.',
  },
];

export function PrepChecklist({ activePersonaId, onLoadPersona }: PrepChecklistProps) {
  const [open, setOpen] = useState(false);

  return (
    <section
      aria-label="Quick start personas and prep checklist"
      className="rounded-xl border border-line bg-surface p-4 sm:p-5"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
          <span className="text-xs font-semibold text-ink-secondary whitespace-nowrap shrink-0">
            Load Sample Persona:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {(Object.values(SAMPLE_PERSONAS)).map((persona) => {
              const isSelected = activePersonaId === persona.id;
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => onLoadPersona(persona.id)}
                  className={`inline-flex min-h-[40px] items-center rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                    isSelected
                      ? 'border-forest bg-forest-soft text-forest'
                      : 'border-line bg-canvas text-ink hover:border-line-strong hover:bg-surface-subtle'
                  }`}
                >
                  {persona.name}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="inline-flex min-h-[40px] items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          <span className="inline-flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-forest" aria-hidden="true" />
            Pre-Questionnaire Prep Checklist
          </span>
          {open ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {open && (
        <div className="mt-4 border-t border-line pt-4">
          <p className="mb-3 text-xs text-ink-muted">
            Estimates work well — use these fallbacks if you do not have bills handy. Nothing is uploaded or stored on any server.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {CHECKLIST_ITEMS.map((item) => (
              <div key={item.label} className="rounded-lg bg-canvas p-3">
                <p className="text-xs font-semibold text-ink">{item.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
