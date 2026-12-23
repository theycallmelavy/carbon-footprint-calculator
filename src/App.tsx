import { Printer } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChallengeGenerator } from './components/ChallengeGenerator';
import { ComparisonChart } from './components/ComparisonChart';
import { AppTab, Header } from './components/Header';
import { MethodologySection } from './components/MethodologySection';
import { MonthlyLog } from './components/MonthlyLog';
import { PrepChecklist } from './components/PrepChecklist';
import { Questionnaire } from './components/Questionnaire';
import { Scorecard } from './components/Scorecard';
import { StartHereModal } from './components/StartHereModal';
import { WhatIfSimulator } from './components/WhatIfSimulator';
import {
  calculateSimulation,
  computeTargetPath,
  CurrencyCode,
  DEFAULT_TOGGLES,
  LifestyleInputs,
  PersonaId,
  SAMPLE_PERSONAS,
  SimulatorToggles,
  TargetLens,
  UnitSystem,
} from './lib/carbonModel';
import { GlobalCity } from './lib/globalCities';
import { decodeStateFromUrl, encodeStateToUrlParams } from './lib/urlSync';

const ALL_ON_TOGGLES: SimulatorToggles = {
  heatPump: true,
  solar100: true,
  switchEv: true,
  transitShift: true,
  cutShortFlight: true,
  cutLongFlight: true,
  veganDiet: true,
  zeroWaste: true,
  halveClothing: true,
  noPlastics: true,
};

function matchesPersona(inputs: LifestyleInputs, id: PersonaId): boolean {
  const ref = SAMPLE_PERSONAS[id].inputs;
  return (Object.keys(ref) as (keyof LifestyleInputs)[]).every((k) => {
    if (k === 'dietServings') {
      const a = inputs.dietServings;
      const b = ref.dietServings;
      return (
        a.beefLambPerWk === b.beefLambPerWk &&
        a.porkPoultryPerWk === b.porkPoultryPerWk &&
        a.fishPerWk === b.fishPerWk &&
        a.dairyCheesePerWk === b.dairyCheesePerWk &&
        a.plantProteinsPerWk === b.plantProteinsPerWk
      );
    }
    return inputs[k] === ref[k];
  });
}

export default function App() {
  const initialState = useMemo(() => decodeStateFromUrl(window.location.search), []);
  const [activeTab, setActiveTab] = useState<AppTab>('calculator');
  const [guideOpen, setGuideOpen] = useState(false);
  const [inputs, setInputs] = useState<LifestyleInputs>(initialState.inputs);
  const [toggles, setToggles] = useState<SimulatorToggles>(initialState.toggles);
  const [targetLens, setTargetLens] = useState<TargetLens>('target-1-5c');
  const [pathFeedback, setPathFeedback] = useState<{
    lens: TargetLens;
    reachedTarget: boolean;
    achievedTons: number;
    targetTons: number;
    selectedCount: number;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const summary = useMemo(
    () => calculateSimulation(inputs, toggles),
    [inputs, toggles]
  );

  const activePersonaId: PersonaId | null =
    (Object.keys(SAMPLE_PERSONAS) as PersonaId[]).find((id) =>
      matchesPersona(inputs, id)
    ) ?? null;

  // Encode live state into URL query string (zero-login, shareable, bookmarkable)
  useEffect(() => {
    const params = encodeStateToUrlParams(inputs, toggles);
    const nextUrl = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }, [inputs, toggles]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  function handleInputChange<K extends keyof LifestyleInputs>(
    key: K,
    value: LifestyleInputs[K]
  ) {
    setInputs((prev) => ({ ...prev, [key]: value }));
    setPathFeedback(null);
  }

  function handleLoadPersona(id: PersonaId) {
    const base = SAMPLE_PERSONAS[id].inputs;
    setInputs({ ...base, dietServings: { ...base.dietServings } });
    setToggles({ ...DEFAULT_TOGGLES });
    setPathFeedback(null);
  }

  function handleSelectCity(city: GlobalCity) {
    setInputs((prev) => ({
      ...prev,
      country: `${city.city}, ${city.country}`,
      zipCode: city.samplePostal,
      gridRegion: city.gridRegion,
      customGridFactor: null,
      unitSystem: city.unitSystem,
      currency: city.currency,
    }));
    setPathFeedback(null);
  }

  function handleUnitChange(unitSystem: UnitSystem) {
    setInputs((prev) => ({ ...prev, unitSystem }));
  }

  function handleCurrencyChange(currency: CurrencyCode) {
    setInputs((prev) => ({ ...prev, currency }));
  }

  function handleToggle(key: keyof SimulatorToggles) {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
    setPathFeedback(null);
  }

  function handleResetLevers() {
    setToggles({ ...DEFAULT_TOGGLES });
    setPathFeedback(null);
  }

  function handleEnableAllLevers() {
    setToggles({ ...ALL_ON_TOGGLES });
    setPathFeedback(null);
  }

  function handleApplyPath(lens: TargetLens) {
    setTargetLens(lens);
    const result = computeTargetPath(inputs, lens);
    setToggles(result.toggles);
    setPathFeedback({
      lens,
      reachedTarget: result.reachedTarget,
      achievedTons: result.achievedTons,
      targetTons: result.targetTons,
      selectedCount: result.selectedCount,
    });
  }

  function handleSelectTab(tab: AppTab) {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleShare() {
    const params = encodeStateToUrlParams(inputs, toggles);
    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareNote(null);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setShareNote(null);
      } catch {
        setShareNote('Copy the URL from your browser address bar to share this scenario.');
      }
      document.body.removeChild(textarea);
    }

    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 2400);
  }

  return (
    <div id="top" className="min-h-screen bg-canvas text-ink">
      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onOpenGuide={() => setGuideOpen(true)}
        onShare={handleShare}
        copied={copied}
      />

      <StartHereModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        onGoToCalculator={() => {
          setActiveTab('calculator');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="mx-auto max-w-[1280px] space-y-6 px-5 py-7 sm:px-8 sm:py-9">
        {activeTab === 'calculator' && (
          <>
            {/* Compact Hero Introduction */}
            <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
                  <span>Zero-login</span>
                  <span aria-hidden="true">·</span>
                  <span>120+ global cities</span>
                  <span aria-hidden="true">·</span>
                  <span>1.5°C target: 2.5 t CO2e/yr</span>
                </div>
                <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
                  Personal Carbon Footprint Calculator &amp; 1.5°C Simulator
                </h1>
                <p className="mt-2 text-sm sm:text-base leading-relaxed text-ink-secondary max-w-2xl">
                  Compare your annual emissions anywhere globally against science-based climate budgets, then toggle lifestyle shifts to see carbon cuts and savings live.
                </p>
                {shareNote && (
                  <p className="mt-2 text-xs font-medium text-amber-800">{shareNote}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-ink-secondary shrink-0 print:hidden">
                <a href="#chart" className="hover:text-forest hover:underline underline-offset-4">
                  Chart
                </a>
                <span aria-hidden="true" className="text-line-strong">·</span>
                <a href="#simulator" className="hover:text-forest hover:underline underline-offset-4">
                  Simulator
                </a>
                <span aria-hidden="true" className="text-line-strong">·</span>
                <a href="#methodology" className="hover:text-forest hover:underline underline-offset-4">
                  Methodology
                </a>
                <span aria-hidden="true" className="text-line-strong">·</span>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-line-strong hover:text-forest cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  Print / PDF
                </button>
              </div>
            </section>

            {/* Section A: Global Personas, City Dropdown, Units, Currency & Prep Checklist */}
            <div className="print:hidden">
              <PrepChecklist
                activePersonaId={activePersonaId}
                currentZip={inputs.zipCode}
                currentCountry={inputs.country}
                onLoadPersona={handleLoadPersona}
                onSelectCity={handleSelectCity}
                unitSystem={inputs.unitSystem}
                currency={inputs.currency}
                onUnitChange={handleUnitChange}
                onCurrencyChange={handleCurrencyChange}
              />
            </div>

            {/* Section D: North-Star Scorecard */}
            <Scorecard summary={summary} currency={inputs.currency} />

            {/* Section B: 4-Bucket Global Lifestyle Questionnaire */}
            <div className="print:hidden">
              <Questionnaire
                inputs={inputs}
                onChange={handleInputChange}
                baselineKg={summary.baselineKg}
              />
            </div>

            {/* Section E: Two-Zone Interactive Chart + En-ROADS-Inspired Simulator */}
            <div className="grid gap-6 xl:grid-cols-12 items-start">
              <div className="xl:col-span-6 xl:sticky xl:top-20 print:static">
                <ComparisonChart summary={summary} targetLens={targetLens} />
              </div>
              <div className="xl:col-span-6">
                <WhatIfSimulator
                  levers={summary.levers}
                  toggles={toggles}
                  currency={inputs.currency}
                  baselineTons={summary.baselineTons}
                  targetLens={targetLens}
                  pathFeedback={pathFeedback}
                  onToggle={handleToggle}
                  onApplyPath={handleApplyPath}
                  onResetAll={handleResetLevers}
                  onEnableAll={handleEnableAllLevers}
                />
              </div>
            </div>

            {/* Section C: Transparent Math & Global Citations */}
            <MethodologySection summary={summary} />
          </>
        )}

        {activeTab === 'monthly-log' && <MonthlyLog inputs={inputs} />}

        {activeTab === 'challenge' && (
          <ChallengeGenerator
            inputs={inputs}
            toggles={toggles}
            summary={summary}
          />
        )}
      </main>

      <footer className="mt-10 border-t border-line bg-surface">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-5 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>
            Two Point Five · Privacy-first calculations running locally in your browser using EPA eGRID, IEA / Ember / CEA India, EPA Emission Factors Hub, UK DESNZ (DEFRA), Poore &amp; Nemecek (2018), and UNEP / Hot or Cool Institute benchmarks.
          </p>
          <button
            type="button"
            onClick={handleShare}
            className="font-semibold text-forest hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto print:hidden"
          >
            {copied ? 'Scenario link copied' : 'Copy shareable scenario link'}
          </button>
        </div>
      </footer>
    </div>
  );
}
