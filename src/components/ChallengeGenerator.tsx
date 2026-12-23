import { Check, Compass, Copy, ExternalLink, RotateCcw, Square, CheckSquare, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getActionResourceGroups } from '../lib/actionResources';
import {
  formatMoney,
  LifestyleInputs,
  SimulationSummary,
  SimulatorToggles,
} from '../lib/carbonModel';
import {
  ChallengeDifficulty,
  ChallengeFocusFilter,
  generateChallengePlan,
  loadChallengeState,
  saveChallengeState,
} from '../lib/challengeModel';

interface ChallengeGeneratorProps {
  inputs: LifestyleInputs;
  toggles: SimulatorToggles;
  summary: SimulationSummary;
}

const DIFFICULTIES: ChallengeDifficulty[] = ['Starter', 'Ambitious', '1.5°C Sprint'];
const FOCUS_FILTERS: { value: ChallengeFocusFilter; label: string }[] = [
  { value: 'Auto', label: 'Top Emissions' },
  { value: 'All', label: 'All Areas' },
  { value: 'Home Energy', label: 'Home Energy' },
  { value: 'Mobility', label: 'Mobility' },
  { value: 'Diet', label: 'Diet' },
  { value: 'Consumption', label: 'Consumption' },
];

export function ChallengeGenerator({ inputs, toggles, summary }: ChallengeGeneratorProps) {
  const initial = useMemo(() => loadChallengeState(), []);
  const [checkedIds, setCheckedIds] = useState<string[]>(initial.checkedIds);
  const [difficulty, setDifficulty] = useState<ChallengeDifficulty>(initial.difficulty);
  const [focus, setFocus] = useState<ChallengeFocusFilter>(initial.focus);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveChallengeState({ checkedIds, difficulty, focus });
  }, [checkedIds, difficulty, focus]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const plan = useMemo(
    () => generateChallengePlan(inputs, toggles, summary, difficulty, focus),
    [inputs, toggles, summary, difficulty, focus]
  );

  const resourceGroups = useMemo(
    () => getActionResourceGroups(inputs.gridRegion, inputs.country),
    [inputs.gridRegion, inputs.country]
  );

  const allTasks = plan.weeks.flatMap((w) => w.tasks);
  const checkedSet = new Set(checkedIds);
  const completedTasks = allTasks.filter((t) => checkedSet.has(t.id));
  const completedCount = completedTasks.length;
  const totalCount = allTasks.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const savedSoFarKg = completedTasks.reduce((s, t) => s + t.estSavedKg, 0);
  const savedSoFarUsd = completedTasks.reduce((s, t) => s + t.estSavedUsd, 0);

  const shareText = `I'm taking a 30-Day 1.5°C Carbon Challenge (${difficulty}): cutting ~${Math.round(
    plan.totalEstKg
  ).toLocaleString()} kg CO2e/month across ${plan.activeFocusCategories.join(', ')}. Try the calculator: ${
    window.location.href
  }`;

  function toggleTask(id: string) {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleResetProgress() {
    setCheckedIds([]);
  }

  async function handleCopySummary() {
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareText;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore clipboard errors gracefully
      }
      document.body.removeChild(textarea);
    }
    setCopiedSummary(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedSummary(false), 2600);
  }

  return (
    <div className="space-y-6">
      {/* Smart Challenge Builder Controls */}
      <section className="rounded-xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
              <span>Tailored to your footprint</span>
              <span aria-hidden="true">·</span>
              <span>Top categories: {plan.topCategories.join(', ')}</span>
            </div>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-ink">
              30-Day 1.5°C Reduction Challenge
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              A concrete 4-week sprint generated from your highest-emission categories and active What-If levers. Progress saves automatically in your browser.
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetProgress}
            disabled={completedCount === 0}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:text-ink disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0 self-start"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Checklist
          </button>
        </div>

        {/* Difficulty & Focus Filters */}
        <div className="mt-5 flex flex-col gap-4 border-t border-line pt-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <span className="text-xs font-semibold text-ink-secondary whitespace-nowrap shrink-0">
              Difficulty:
            </span>
            <div className="inline-flex rounded-lg bg-surface-subtle p-1 gap-1 self-start">
              {DIFFICULTIES.map((d) => {
                const active = difficulty === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-surface text-forest shadow-xs'
                        : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <span className="text-xs font-semibold text-ink-secondary whitespace-nowrap shrink-0">
              Focus:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {FOCUS_FILTERS.map((f) => {
                const active = focus === f.value;
                return (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => setFocus(f.value)}
                    className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border-forest bg-forest-soft text-forest'
                        : 'border-line bg-canvas text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Progress Strip */}
        <div className="mt-5 rounded-xl bg-canvas p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-semibold text-ink-secondary">Sprint Progress</span>
              <p className="mt-1 font-display text-2xl font-bold text-ink tabular-nums">
                {progressPct}%{' '}
                <span className="font-sans text-sm font-medium text-ink-secondary">
                  ({completedCount} of {totalCount} actions completed)
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 font-mono text-xs tabular-nums">
              <div>
                <span className="font-sans text-ink-muted">Unlocked: </span>
                <span className="font-semibold text-emerald-700">
                  -{Math.round(savedSoFarKg).toLocaleString()} kg CO2e
                </span>
                <span className="text-ink-muted"> / {Math.round(plan.totalEstKg).toLocaleString()} kg goal</span>
              </div>
              <div>
                <span className="font-sans text-ink-muted">Est. savings: </span>
                <span className="font-semibold text-forest">
                  {formatMoney(savedSoFarUsd, inputs.currency)}
                </span>
                <span className="text-ink-muted"> / {formatMoney(plan.totalEstUsd, inputs.currency)}</span>
              </div>
            </div>
          </div>

          <div className="mt-3 h-2.5 w-full rounded-full bg-line overflow-hidden">
            <div
              className="h-full rounded-full bg-forest transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* 4-Week Interactive Checklist */}
      <div className="grid gap-5 lg:grid-cols-2">
        {plan.weeks.map((week) => {
          const weekDone = week.tasks.filter((t) => checkedSet.has(t.id)).length;
          return (
            <section
              key={week.week}
              className="rounded-xl border border-line bg-surface p-5 flex flex-col"
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-line">
                <div>
                  <h3 className="text-base font-semibold tracking-tight text-ink">
                    {week.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-ink-secondary">{week.subtitle}</p>
                </div>
                <span className="font-mono text-xs font-semibold text-ink-muted tabular-nums whitespace-nowrap shrink-0">
                  {weekDone}/{week.tasks.length}
                </span>
              </div>

              <div className="mt-3 divide-y divide-line/60 flex-1">
                {week.tasks.map((task) => {
                  const isDone = checkedSet.has(task.id);
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      className={`w-full text-left py-3.5 px-2.5 -mx-2.5 rounded-lg transition-colors flex items-start gap-3 cursor-pointer ${
                        isDone ? 'bg-forest-soft/60' : 'hover:bg-canvas'
                      }`}
                    >
                      <span className="mt-0.5 shrink-0 text-forest">
                        {isDone ? (
                          <CheckSquare className="h-5 w-5" aria-hidden="true" />
                        ) : (
                          <Square className="h-5 w-5 text-line-strong" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-ink-muted">
                          <span>{task.category}</span>
                          {task.priorityTag && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-forest font-semibold">{task.priorityTag}</span>
                            </>
                          )}
                        </div>
                        <p
                          className={`mt-0.5 text-sm font-semibold ${
                            isDone ? 'line-through text-ink-muted' : 'text-ink'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                          {task.action}
                        </p>
                        <div className="mt-2 flex items-center gap-3 font-mono text-xs tabular-nums">
                          <span className="font-semibold text-emerald-700">
                            -{task.estSavedKg} kg CO2e
                          </span>
                          <span className="text-line-strong" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-ink-secondary">
                            ~{formatMoney(task.estSavedUsd, inputs.currency)} saved
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Shareable Advocacy Card */}
      <section className="rounded-xl border border-forest-border bg-forest-soft/65 p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Shareable Advocacy Card
            </div>
            <p className="mt-2 rounded-lg border border-forest-border bg-surface p-3.5 font-mono text-xs leading-relaxed text-ink break-words">
              {shareText}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-forest px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-forest-hover cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-center"
          >
            {copiedSummary ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                Summary Copied
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy Shareable Summary
              </>
            )}
          </button>
        </div>
      </section>

      {/* Regional Action Resources */}
      <section
        aria-labelledby="action-resources-heading"
        className="rounded-xl border border-line bg-surface p-5 sm:p-6"
      >
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-forest" aria-hidden="true" />
              <h3 id="action-resources-heading" className="text-lg font-semibold tracking-tight text-ink">
                Practical Action Resources
              </h3>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-ink-secondary">
              Curated portals matched to <span className="font-semibold text-ink">{inputs.country || 'your region'}</span> — energy rebates, fast plant-based cooking, and repair/secondhand networks.
            </p>
          </div>
          <span className="text-[11px] font-medium text-ink-muted shrink-0">
            All links open in a new tab
          </span>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-3">
          {resourceGroups.map((group) => (
            <div
              key={group.id}
              className="rounded-xl border border-line bg-canvas p-4 flex flex-col"
            >
              <h4 className="text-sm font-semibold text-ink">{group.title}</h4>
              <p className="mt-1 text-xs text-ink-secondary">{group.subtitle}</p>

              <ul className="mt-3 divide-y divide-line/70 flex-1">
                {group.items.map((item) => (
                  <li key={item.url} className="py-2.5 first:pt-1 last:pb-0">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-forest group-hover:underline underline-offset-2">
                          {item.title}
                        </span>
                        <ExternalLink
                          className="h-3.5 w-3.5 shrink-0 text-ink-muted group-hover:text-forest mt-0.5"
                          aria-hidden="true"
                        />
                      </div>
                      <p className="mt-0.5 text-[11px] font-medium text-ink-muted">
                        {item.regionTag}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-ink-secondary">
                        {item.description}
                      </p>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-ink-muted">
          Because Two Point Five runs strictly in your browser without a live search backend, energy links point to official national/regional rebate portals rather than street-level utility scrapers.
        </p>
      </section>
    </div>
  );
}
