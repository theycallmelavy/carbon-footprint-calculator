import { ChevronDown, ChevronUp, ClipboardList, Globe } from 'lucide-react';
import { useState } from 'react';
import {
  CURRENCY_META,
  CURRENCY_OPTIONS,
  CurrencyCode,
  PersonaId,
  SAMPLE_PERSONAS,
  UnitSystem,
} from '../lib/carbonModel';
import { GlobalCity } from '../lib/globalCities';
import { CityPicker } from './CityPicker';

interface PrepChecklistProps {
  activePersonaId: PersonaId | null;
  currentZip: string;
  currentCountry: string;
  onLoadPersona: (id: PersonaId) => void;
  onSelectCity: (city: GlobalCity) => void;
  unitSystem: UnitSystem;
  currency: CurrencyCode;
  onUnitChange: (unit: UnitSystem) => void;
  onCurrencyChange: (currency: CurrencyCode) => void;
}

const CHECKLIST_ITEMS = [
  {
    label: 'Electric bill',
    detail: 'Monthly kWh + utility green power or solar % (US avg ~880 kWh/mo; urban India ~250–400 kWh/mo).',
  },
  {
    label: 'Gas / LPG bill',
    detail: 'Monthly natural gas therms (or ~8 therms/mo per half 14.2 kg LPG cylinder; 0 if all-electric).',
  },
  {
    label: 'Driving & transit',
    detail: 'Average weekly personal driving and public transit distance (switch mi / km anytime).',
  },
  {
    label: 'Flights (past 12 mo)',
    detail: 'Round-trips under 3 hours vs. 3+ hours anywhere globally.',
  },
  {
    label: 'Diet & shopping',
    detail: 'General diet tier, food waste habit, quarterly clothing items, and plastic habit.',
  },
];

export function PrepChecklist({
  activePersonaId,
  currentZip,
  currentCountry,
  onLoadPersona,
  onSelectCity,
  unitSystem,
  currency,
  onUnitChange,
  onCurrencyChange,
}: PrepChecklistProps) {
  const [open, setOpen] = useState(false);

  return (
    <section
      aria-label="Quick start personas, global city dropdown, units, and prep checklist"
      className="rounded-xl border border-line bg-surface p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary whitespace-nowrap shrink-0">
            <Globe className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
            Personas:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {Object.values(SAMPLE_PERSONAS).map((persona) => {
              const isSelected = activePersonaId === persona.id;
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => onLoadPersona(persona.id)}
                  title={`${persona.regionTag} — ${persona.subtitle}`}
                  className={`inline-flex min-h-[40px] flex-col justify-center rounded-lg border px-3 py-1.5 text-left transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                    isSelected
                      ? 'border-forest bg-forest-soft text-forest'
                      : 'border-line bg-canvas text-ink hover:border-line-strong hover:bg-surface-subtle'
                  }`}
                >
                  <span className="text-xs font-semibold leading-tight">{persona.name}</span>
                  <span className="text-[10px] font-medium text-ink-muted leading-tight">
                    {persona.regionTag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Global searchable city dropdown */}
          <CityPicker
            currentZip={currentZip}
            currentCountry={currentCountry}
            onSelectCity={onSelectCity}
          />

          {/* Distance unit toggle */}
          <div
            role="group"
            aria-label="Distance units"
            className="inline-flex rounded-lg bg-surface-subtle p-1 gap-0.5 shrink-0"
          >
            {(['mi', 'km'] as UnitSystem[]).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => onUnitChange(u)}
                className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  unitSystem === u
                    ? 'bg-surface text-forest shadow-xs'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {u}
              </button>
            ))}
          </div>

          {/* Currency selector */}
          <select
            aria-label="Display currency"
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
            className="min-h-[38px] rounded-lg border border-line bg-canvas px-2.5 py-1 text-xs font-semibold text-ink hover:border-line-strong focus:border-forest focus:outline-none cursor-pointer"
          >
            {CURRENCY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {CURRENCY_META[c].label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            className="inline-flex min-h-[38px] items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            <span className="inline-flex items-center gap-1.5">
              <ClipboardList className="h-4 w-4 text-forest" aria-hidden="true" />
              Checklist
            </span>
            {open ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line pt-4">
          <p className="mb-3 text-xs text-ink-muted">
            Works anywhere globally — pick any major city in the dropdown, or type your own postal code and custom utility grid factor in Home Energy. Nothing is uploaded to any server.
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
