import { useEffect, useMemo, useRef, useState } from 'react';
import { ComparisonChart } from './components/ComparisonChart';
import { Header } from './components/Header';
import { MethodologySection } from './components/MethodologySection';
import { PrepChecklist } from './components/PrepChecklist';
import { Questionnaire } from './components/Questionnaire';
import { Scorecard } from './components/Scorecard';
import { WhatIfSimulator } from './components/WhatIfSimulator';
import {
  calculateSimulation,
  DEFAULT_TOGGLES,
  LifestyleInputs,
  SAMPLE_PERSONAS,
  SimulatorToggles,
} from './lib/carbonModel';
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

function matchesPersona(
  inputs: LifestyleInputs,
  id: 'wa-baseline' | 'us-commuter'
): boolean {
  const ref = SAMPLE_PERSONAS[id].inputs;
  return (Object.keys(ref) as (keyof LifestyleInputs)[]).every(
    (k) => inputs[k] === ref[k]
  );
}

export default function App() {
  const initialState = useMemo(() => decodeStateFromUrl(window.location.search), []);
  const [inputs, setInputs] = useState<LifestyleInputs>(initialState.inputs);
  const [toggles, setToggles] = useState<SimulatorToggles>(initialState.toggles);
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const summary = useMemo(
    () => calculateSimulation(inputs, toggles),
    [inputs, toggles]
  );

  const activePersonaId: 'wa-baseline' | 'us-commuter' | null = matchesPersona(
    inputs,
    'wa-baseline'
  )
    ? 'wa-baseline'
    : matchesPersona(inputs, 'us-commuter')
    ? 'us-commuter'
    : null;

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
  }

  function handleLoadPersona(id: 'wa-baseline' | 'us-commuter') {
    setInputs({ ...SAMPLE_PERSONAS[id].inputs });
    setToggles({ ...DEFAULT_TOGGLES });
  }

  function handleToggle(key: keyof SimulatorToggles) {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function handleResetLevers() {
    setToggles({ ...DEFAULT_TOGGLES });
  }

  function handleEnableAllLevers() {
    setToggles({ ...ALL_ON_TOGGLES });
  }

  async function handleShare() {
    const params = encodeStateToUrlParams(inputs, toggles);
    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareNote(null);
    } catch {
      // Fallback for restricted clipboard contexts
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
      <Header onShare={handleShare} copied={copied} />

      <main className="mx-auto max-w-[1280px] space-y-6 px-5 py-8 sm:px-8 sm:py-10">
        {/* Compact Hero Introduction */}
        <section className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
            <span>Zero-login</span>
            <span aria-hidden="true">·</span>
            <span>URL-encoded scenario</span>
            <span aria-hidden="true">·</span>
            <span>1.5°C target: 2.5 t CO2e/yr by 2030</span>
          </div>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Personal Carbon Footprint Calculator &amp; 1.5°C Simulator
          </h1>
          <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-ink-secondary max-w-2xl">
            Measure your annual emissions against science-based climate budgets, then toggle realistic lifestyle shifts to see carbon reductions and personal savings live.
          </p>
          {shareNote && (
            <p className="mt-2 text-xs font-medium text-amber-800">{shareNote}</p>
          )}
        </section>

        {/* Section A: Prep Checklist & Sample Personas */}
        <PrepChecklist
          activePersonaId={activePersonaId}
          onLoadPersona={handleLoadPersona}
        />

        {/* Section D: North-Star Scorecard */}
        <Scorecard summary={summary} />

        {/* Section B: 4-Bucket Lifestyle Questionnaire */}
        <Questionnaire
          inputs={inputs}
          onChange={handleInputChange}
          baselineKg={summary.baselineKg}
        />

        {/* Section E: Two-Zone Interactive Chart + En-ROADS-Inspired Simulator */}
        <div className="grid gap-6 xl:grid-cols-12 items-start">
          <div className="xl:col-span-6 xl:sticky xl:top-20">
            <ComparisonChart summary={summary} />
          </div>
          <div className="xl:col-span-6">
            <WhatIfSimulator
              levers={summary.levers}
              toggles={toggles}
              onToggle={handleToggle}
              onResetAll={handleResetLevers}
              onEnableAll={handleEnableAllLevers}
            />
          </div>
        </div>

        {/* Section C: Transparent Math & Citations */}
        <MethodologySection summary={summary} />
      </main>

      <footer className="mt-10 border-t border-line bg-surface">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-5 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>
            Footprint 1.5 · All calculations run locally in your browser using EPA eGRID, EPA Emission Factors Hub, UK DESNZ (DEFRA), Poore &amp; Nemecek (2018), and UNEP / Hot or Cool Institute benchmarks.
          </p>
          <button
            type="button"
            onClick={handleShare}
            className="font-semibold text-forest hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            {copied ? 'Scenario link copied' : 'Copy shareable scenario link'}
          </button>
        </div>
      </footer>
    </div>
  );
}
