import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Download,
  ExternalLink,
  FileJson,
  Sparkles,
  Table2,
  Trash2,
  TrendingUp,
  Upload,
  X,
} from 'lucide-react';
import { ChangeEvent, useMemo, useRef, useState } from 'react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  DIET_BASE_KG,
  DietTier,
  FOOD_WASTE_MULTIPLIER,
  FoodWasteHabit,
  fromDisplayDistance,
  GRID_FACTORS,
  GRID_OPTIONS,
  GridRegion,
  LifestyleInputs,
  MONTHLY_1_5C_BUDGET_KG,
  PLASTIC_KG,
  PlasticHabit,
  TARGET_1_5C_TONS,
  toDisplayDistance,
  VehicleType,
} from '../lib/carbonModel';
import {
  buildMonthlyLogCsv,
  buildMonthlyLogTsv,
  calculateMonthlyEmissions,
  createEntryFromBaseline,
  loadMonthlyLog,
  MonthKey,
  MonthlyLogEntry,
  MonthlyLogMap,
  MONTHS_2027,
  sanitizeLogMap,
  saveMonthlyLog,
  triggerFileDownload,
} from '../lib/monthlyLog';

interface MonthlyLogProps {
  inputs: LifestyleInputs;
}

const DIET_TIERS = Object.keys(DIET_BASE_KG) as DietTier[];
const WASTE_OPTIONS = Object.keys(FOOD_WASTE_MULTIPLIER) as FoodWasteHabit[];
const PLASTIC_OPTIONS = Object.keys(PLASTIC_KG) as PlasticHabit[];
const VEHICLE_OPTIONS: VehicleType[] = [
  'Gas Car',
  'Hybrid',
  'Plug-in Hybrid',
  'EV',
  'Two-Wheeler / Scooter',
  'No Car',
];

const inputClass =
  'w-full min-h-[40px] rounded-lg border border-line bg-canvas px-3 py-1.5 text-sm text-ink transition-colors hover:border-line-strong focus:border-forest focus:bg-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/20 tabular-nums';
const labelClass = 'block text-xs font-semibold text-ink-secondary mb-1.5';

interface MonthlyTooltipPayload {
  payload?: {
    month: string;
    actualKg: number | null;
    cumulativeKg: number | null;
    targetPaceKg: number;
    logged: boolean;
  };
}

function MonthlyChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: MonthlyTooltipPayload[];
}) {
  if (!active || !payload || !payload[0]?.payload) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-lg border border-line bg-surface px-3.5 py-2.5 shadow-md text-xs font-mono tabular-nums">
      <p className="font-sans font-semibold text-ink mb-1.5">{d.month} 2027</p>
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-5">
          <span className="font-sans text-ink-secondary">Actual Month:</span>
          <span className="font-semibold text-forest">
            {d.logged && d.actualKg !== null ? `${d.actualKg.toFixed(1)} kg` : 'Unlogged'}
          </span>
        </div>
        <div className="flex items-center justify-between gap-5">
          <span className="font-sans text-ink-secondary">Cumulative YTD:</span>
          <span className="font-semibold text-teal-800">
            {d.cumulativeKg !== null ? `${d.cumulativeKg.toFixed(1)} kg` : '—'}
          </span>
        </div>
        <div className="flex items-center justify-between gap-5 border-t border-line pt-1">
          <span className="font-sans text-ink-secondary">1.5°C Pace:</span>
          <span className="font-semibold text-amber-800">{d.targetPaceKg.toFixed(1)} kg</span>
        </div>
      </div>
    </div>
  );
}

export function MonthlyLog({ inputs }: MonthlyLogProps) {
  const [log, setLog] = useState<MonthlyLogMap>(() => loadMonthlyLog());
  const [selectedMonth, setSelectedMonth] = useState<MonthKey>('2027-01');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [sheetsOpen, setSheetsOpen] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const unitLabel = inputs.unitSystem === 'km' ? 'km' : 'mi';

  function persistLog(next: MonthlyLogMap) {
    setLog(next);
    saveMonthlyLog(next);
  }

  function showStatus(type: 'ok' | 'err', text: string) {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback((curr) => (curr?.text === text ? null : curr));
    }, 4500);
  }

  const activeEntry = log[selectedMonth];
  const draftEntry: MonthlyLogEntry = useMemo(
    () => activeEntry ?? createEntryFromBaseline(inputs),
    [activeEntry, inputs]
  );

  const selectedMonthMeta = MONTHS_2027.find((m) => m.key === selectedMonth) ?? MONTHS_2027[0];
  const draftEmissions = useMemo(() => calculateMonthlyEmissions(draftEntry), [draftEntry]);

  // Compute YTD analytics & chart series across Jan-Dec 2027
  const analytics = useMemo(() => {
    let runningYtdKg = 0;
    let loggedCount = 0;
    const chartData = MONTHS_2027.map((m, idx) => {
      const entry = log[m.key];
      const emissions = entry ? calculateMonthlyEmissions(entry) : null;
      if (emissions) {
        runningYtdKg += emissions.totalKg;
        loggedCount += 1;
      }
      return {
        month: m.short,
        key: m.key,
        logged: Boolean(entry),
        actualKg: emissions ? Number(emissions.totalKg.toFixed(1)) : null,
        cumulativeKg: emissions ? Number(runningYtdKg.toFixed(1)) : null,
        targetPaceKg: Number(((idx + 1) * MONTHLY_1_5C_BUDGET_KG).toFixed(1)),
      };
    });

    // Smooth cumulative carry-forward across logged months up to the last logged month
    let lastLoggedIndex = -1;
    chartData.forEach((d, i) => {
      if (d.logged) lastLoggedIndex = i;
    });
    let cum = 0;
    for (let i = 0; i <= lastLoggedIndex; i++) {
      if (chartData[i].actualKg !== null) {
        cum += chartData[i].actualKg!;
      }
      chartData[i].cumulativeKg = Number(cum.toFixed(1));
    }

    const ytdKg = runningYtdKg;
    const ytdTons = ytdKg / 1000;
    const remainingKg = TARGET_1_5C_TONS * 1000 - ytdKg;
    const projectedYearEndTons = loggedCount > 0 ? (ytdKg / loggedCount) * 12 / 1000 : null;
    const maxMonthlyKg = Math.max(
      320,
      ...chartData.map((d) => d.actualKg ?? 0)
    );

    return {
      chartData,
      ytdKg,
      ytdTons,
      remainingKg,
      loggedCount,
      projectedYearEndTons,
      maxMonthlyKg: Math.ceil(maxMonthlyKg * 1.15),
    };
  }, [log]);

  function updateField<K extends keyof MonthlyLogEntry>(key: K, value: MonthlyLogEntry[K]) {
    const base = log[selectedMonth] ?? createEntryFromBaseline(inputs);
    const updated: MonthlyLogEntry = {
      ...base,
      [key]: value,
      updatedAt: new Date().toISOString(),
    };
    persistLog({ ...log, [selectedMonth]: updated });
  }

  function handlePrefillFromBaseline() {
    const prefilled = createEntryFromBaseline(inputs);
    persistLog({ ...log, [selectedMonth]: prefilled });
    showStatus('ok', `Pre-filled ${selectedMonthMeta.label} from your current questionnaire baseline.`);
  }

  function handleClearMonth() {
    if (!log[selectedMonth]) return;
    const next = { ...log };
    delete next[selectedMonth];
    persistLog(next);
    showStatus('ok', `Cleared ${selectedMonthMeta.label}.`);
  }

  function handleExportCsv() {
    const csv = buildMonthlyLogCsv(log);
    triggerFileDownload('footprint-2027-monthly-log.csv', csv, 'text/csv;charset=utf-8;');
    showStatus('ok', 'Exported footprint-2027-monthly-log.csv.');
  }

  async function handleCopyForSheets() {
    const tsv = buildMonthlyLogTsv(log);
    try {
      await navigator.clipboard.writeText(tsv);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = tsv;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // Fallback: download CSV if clipboard blocked
        handleExportCsv();
      }
      document.body.removeChild(textarea);
    }
    setSheetsOpen(true);
    showStatus('ok', 'Copied all 12 months in Google Sheets format — open a blank sheet and paste.');
  }

  function handleExportJson() {
    const payload = {
      app: 'Two Point Five',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      baselineSnapshot: inputs,
      entries: log,
    };
    triggerFileDownload(
      'footprint-2027-backup.json',
      JSON.stringify(payload, null, 2),
      'application/json'
    );
    showStatus('ok', 'Exported footprint-2027-backup.json.');
  }

  function handleImportFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object') {
          showStatus('err', 'Invalid backup file: expected a JSON object.');
          return;
        }
        const cleaned = sanitizeLogMap(parsed as Record<string, unknown>);
        const count = Object.keys(cleaned).length;
        if (count === 0) {
          showStatus('err', 'No valid 2027 month entries found in this JSON file.');
          return;
        }
        persistLog(cleaned);
        showStatus('ok', `Imported ${count} month${count === 1 ? '' : 's'} into your 2027 log.`);
      } catch {
        showStatus('err', 'Could not parse JSON backup file.');
      }
    };
    reader.readAsText(file);
  }

  function handleClearAll() {
    if (!confirmClearAll) {
      setConfirmClearAll(true);
      window.setTimeout(() => setConfirmClearAll(false), 4000);
      return;
    }
    persistLog({});
    setConfirmClearAll(false);
    showStatus('ok', 'Cleared all 2027 monthly log entries from this browser.');
  }

  const isOverBudget = analytics.remainingKg < 0;

  return (
    <div className="space-y-6">
      {/* Header & Data Portability Toolbar */}
      <section className="rounded-xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
              <span>Saved locally in your browser</span>
              <span aria-hidden="true">·</span>
              <span>Monthly 1.5°C budget: 208.3 kg CO2e</span>
            </div>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-ink">
              2027 Monthly Carbon Budget Log
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Track actual monthly bills, commutes, flights, and habits against your 2.5 t CO2e/year Paris budget.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-line bg-canvas px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-surface-subtle cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleCopyForSheets}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-forest-border bg-forest-soft px-3.5 py-2 text-xs font-semibold text-forest transition-colors hover:bg-forest/15 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
              Google Sheets
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-line bg-canvas px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-surface-subtle cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileJson className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
              Export JSON (Backup)
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-forest px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-forest-hover cursor-pointer whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="hidden"
              aria-label="Import 2027 JSON backup"
            />
            {analytics.loggedCount > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  confirmClearAll
                    ? 'border-orange-300 bg-orange-50 text-orange-800'
                    : 'border-line bg-surface text-ink-muted hover:text-ink'
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {confirmClearAll ? 'Confirm Clear' : 'Clear Log'}
              </button>
            )}
          </div>
        </div>

        {sheetsOpen && (
          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-forest-border bg-forest-soft/65 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1 text-xs leading-relaxed text-ink">
              <p className="font-semibold text-forest">
                Ready for Google Sheets (zero login required)
              </p>
              <p className="mt-1 text-ink-secondary">
                All 23 columns (Jan–Dec 2027) are copied to your clipboard. Open a blank sheet, click cell <strong>A1</strong>, and press <strong>Ctrl+V</strong> (or <strong>⌘+V</strong>). Prefer uploading? Click <strong>Export CSV</strong> and use <em>File → Import → Upload</em> inside Google Sheets.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href="https://sheets.new"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-forest px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-forest-hover whitespace-nowrap shrink-0"
              >
                Open sheets.new
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => setSheetsOpen(false)}
                aria-label="Dismiss Google Sheets guide"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-forest-border bg-surface text-ink-secondary hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {feedback && (
          <div
            role="status"
            className={`mt-4 flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium ${
              feedback.type === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-orange-200 bg-orange-50 text-orange-900'
            }`}
          >
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </section>

      {/* KPI Row */}
      <section aria-label="2027 budget KPIs" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface p-5">
          <span className="text-xs font-semibold text-ink-secondary">YTD Total Emissions</span>
          <p className="mt-2 font-display text-3xl font-bold text-ink tabular-nums">
            {analytics.ytdTons.toFixed(2)} <span className="text-sm font-medium text-ink-secondary">t</span>
          </p>
          <p className="mt-1 font-mono text-xs text-ink-muted tabular-nums">
            {Math.round(analytics.ytdKg).toLocaleString()} kg CO2e logged
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-secondary">
              Remaining 2027 1.5°C Budget
            </span>
            {isOverBudget ? (
              <AlertTriangle className="h-4 w-4 text-orange-600" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            )}
          </div>
          <p
            className={`mt-2 font-display text-3xl font-bold tabular-nums ${
              isOverBudget ? 'text-orange-700' : 'text-emerald-700'
            }`}
          >
            {isOverBudget
              ? `-${Math.abs(Math.round(analytics.remainingKg)).toLocaleString()}`
              : Math.round(analytics.remainingKg).toLocaleString()}{' '}
            <span className="text-sm font-medium text-ink-secondary">kg</span>
          </p>
          <p className="mt-1 text-xs text-ink-muted tabular-nums">
            {isOverBudget
              ? `Over 2.50 t budget by ${(Math.abs(analytics.remainingKg) / 1000).toFixed(2)} t.`
              : `${(analytics.remainingKg / 1000).toFixed(2)} t left of 2.50 t annual budget.`}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-secondary">Projected Year-End Total</span>
            <TrendingUp className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-ink tabular-nums">
            {analytics.projectedYearEndTons !== null ? (
              <>
                {analytics.projectedYearEndTons.toFixed(2)}{' '}
                <span className="text-sm font-medium text-ink-secondary">t/yr</span>
              </>
            ) : (
              <span className="text-xl text-ink-muted">—</span>
            )}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {analytics.projectedYearEndTons !== null
              ? analytics.projectedYearEndTons <= TARGET_1_5C_TONS
                ? 'Annualized pace is within 1.5°C.'
                : 'Annualized pace from logged months.'
              : 'Log your first month to project pace.'}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-secondary">Months Logged</span>
            <BarChart3 className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-ink tabular-nums">
            {analytics.loggedCount} <span className="text-sm font-medium text-ink-secondary">/ 12</span>
          </p>
          <div className="mt-2.5 h-2 w-full rounded-full bg-surface-subtle overflow-hidden">
            <div
              className="h-full rounded-full bg-forest transition-all duration-300"
              style={{ width: `${(analytics.loggedCount / 12) * 100}%` }}
            />
          </div>
        </div>
      </section>

      {/* Combined Monthly Bars + Cumulative Line + Pace Chart */}
      <section className="rounded-xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold tracking-tight text-ink">
              2027 Monthly Actuals vs. Cumulative 1.5°C Pace
            </h3>
            <p className="mt-1 text-xs text-ink-secondary">
              Left axis shows monthly actual kg CO2e (bars); right axis shows cumulative YTD vs. the 208.3 kg/mo 1.5°C pace line.
            </p>
          </div>
          <span className="font-mono text-xs text-ink-muted tabular-nums whitespace-nowrap shrink-0">
            Target pace: 208.3 kg/mo
          </span>
        </div>

        <div className="mt-5 h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={analytics.chartData} margin={{ top: 16, right: 12, left: -4, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e8e3" vertical={false} />
              <XAxis
                dataKey="month"
                axisLine={{ stroke: '#dce1db' }}
                tickLine={false}
                tick={{ fill: '#48564f', fontSize: 12 }}
              />
              <YAxis
                yAxisId="monthly"
                domain={[0, analytics.maxMonthlyKg]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#66756d', fontSize: 11 }}
                tickFormatter={(v: number) => `${v}`}
              />
              <YAxis
                yAxisId="cumulative"
                orientation="right"
                domain={[0, Math.max(2600, Math.ceil(analytics.ytdKg * 1.15))]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#66756d', fontSize: 11 }}
                tickFormatter={(v: number) => `${v}`}
              />
              <Tooltip content={<MonthlyChartTooltip />} />
              <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: 12, fontSize: 12 }} />
              <ReferenceLine
                yAxisId="monthly"
                y={MONTHLY_1_5C_BUDGET_KG}
                stroke="#1b5e41"
                strokeOpacity={0.35}
                strokeDasharray="4 4"
              />
              <Bar
                yAxisId="monthly"
                dataKey="actualKg"
                name="Actual Monthly (kg)"
                fill="#1b5e41"
                radius={[4, 4, 0, 0]}
                maxBarSize={32}
              />
              <Line
                yAxisId="cumulative"
                type="monotone"
                dataKey="targetPaceKg"
                name="1.5°C Pace Line (kg)"
                stroke="#b45309"
                strokeWidth={2}
                strokeDasharray="6 4"
                dot={false}
              />
              <Line
                yAxisId="cumulative"
                type="monotone"
                dataKey="cumulativeKg"
                name="Cumulative YTD (kg)"
                stroke="#0f766e"
                strokeWidth={2.5}
                connectNulls
                dot={{ r: 3.5, fill: '#0f766e' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Month Picker + Entry Form */}
      <section className="rounded-xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold tracking-tight text-ink">
              Log Monthly Actuals — {selectedMonthMeta.label}
            </h3>
            <p className="mt-0.5 text-xs text-ink-secondary">
              {activeEntry
                ? `Logged · Estimated ${draftEmissions.totalKg.toFixed(1)} kg CO2e (${
                    draftEmissions.budgetDeltaKg > 0 ? '+' : ''
                  }${draftEmissions.budgetDeltaKg.toFixed(1)} kg vs 208.3 kg budget)`
                : 'Not logged yet — click Pre-fill from Baseline to copy your questionnaire settings or enter actuals below.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrefillFromBaseline}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-forest-border bg-forest-soft px-3 py-1.5 text-xs font-semibold text-forest transition-colors hover:bg-forest/15 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Pre-fill from Baseline
            </button>
            {activeEntry && (
              <button
                type="button"
                onClick={handleClearMonth}
                className="inline-flex min-h-[38px] items-center rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink-secondary hover:text-ink cursor-pointer whitespace-nowrap shrink-0"
              >
                Clear Month
              </button>
            )}
          </div>
        </div>

        {/* Jan - Dec selector pills */}
        <div className="mt-4 grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-12">
          {MONTHS_2027.map((m) => {
            const entry = log[m.key];
            const isSelected = selectedMonth === m.key;
            const total = entry ? calculateMonthlyEmissions(entry).totalKg : null;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setSelectedMonth(m.key)}
                className={`flex flex-col items-center justify-center rounded-lg border px-2 py-2 text-xs transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-forest bg-forest text-white'
                    : entry
                    ? 'border-forest-border bg-forest-soft/70 text-ink hover:bg-forest-soft'
                    : 'border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink'
                }`}
              >
                <span className="font-semibold">{m.short}</span>
                <span
                  className={`mt-0.5 font-mono text-[10px] tabular-nums ${
                    isSelected ? 'text-white/85' : entry ? 'text-forest' : 'text-ink-muted'
                  }`}
                >
                  {total !== null ? `${Math.round(total)}kg` : '—'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Entry Fields */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="m-grid" className={labelClass}>
              Grid Region
            </label>
            <select
              id="m-grid"
              value={draftEntry.gridRegion}
              onChange={(e) => {
                const nextGrid = e.target.value as GridRegion;
                const base = log[selectedMonth] ?? createEntryFromBaseline(inputs);
                persistLog({
                  ...log,
                  [selectedMonth]: {
                    ...base,
                    gridRegion: nextGrid,
                    customGridFactor: null,
                    updatedAt: new Date().toISOString(),
                  },
                });
              }}
              className={inputClass}
            >
              {GRID_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g} ({GRID_FACTORS[g]})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="m-hh" className={labelClass}>
              Household Size
            </label>
            <input
              id="m-hh"
              type="number"
              min={1}
              max={20}
              value={draftEntry.householdSize}
              onChange={(e) =>
                updateField('householdSize', Math.max(1, Math.floor(Number(e.target.value) || 1)))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="m-kwh" className={labelClass}>
              Electricity Used (kWh)
            </label>
            <input
              id="m-kwh"
              type="number"
              min={0}
              value={draftEntry.electricityKwh}
              onChange={(e) => updateField('electricityKwh', Math.max(0, Number(e.target.value) || 0))}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="m-ren" className={labelClass}>
              Renewable Electricity (%)
            </label>
            <input
              id="m-ren"
              type="number"
              min={0}
              max={100}
              value={draftEntry.renewablePct}
              onChange={(e) =>
                updateField('renewablePct', Math.min(100, Math.max(0, Number(e.target.value) || 0)))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="m-gas" className={labelClass}>
              Natural Gas / LPG (therms)
            </label>
            <input
              id="m-gas"
              type="number"
              min={0}
              step={0.5}
              value={draftEntry.gasTherms}
              onChange={(e) => updateField('gasTherms', Math.max(0, Number(e.target.value) || 0))}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="m-veh" className={labelClass}>
              Vehicle Type
            </label>
            <select
              id="m-veh"
              value={draftEntry.vehicleType}
              onChange={(e) => updateField('vehicleType', e.target.value as VehicleType)}
              className={inputClass}
            >
              {VEHICLE_OPTIONS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="m-drive" className={labelClass}>
              Distance Driven ({unitLabel})
            </label>
            <input
              id="m-drive"
              type="number"
              min={0}
              value={toDisplayDistance(draftEntry.milesDriven, inputs.unitSystem)}
              onChange={(e) =>
                updateField(
                  'milesDriven',
                  Math.max(0, fromDisplayDistance(Number(e.target.value) || 0, inputs.unitSystem))
                )
              }
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="m-transit" className={labelClass}>
              Public Transit ({unitLabel})
            </label>
            <input
              id="m-transit"
              type="number"
              min={0}
              value={toDisplayDistance(draftEntry.transitMiles, inputs.unitSystem)}
              onChange={(e) =>
                updateField(
                  'transitMiles',
                  Math.max(0, fromDisplayDistance(Number(e.target.value) || 0, inputs.unitSystem))
                )
              }
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="m-sf" className={labelClass}>
              Short-Haul Flights (&lt;3 hrs)
            </label>
            <input
              id="m-sf"
              type="number"
              min={0}
              step={1}
              value={draftEntry.shortFlights}
              onChange={(e) =>
                updateField('shortFlights', Math.max(0, Math.floor(Number(e.target.value) || 0)))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="m-lf" className={labelClass}>
              Long-Haul Flights (3+ hrs)
            </label>
            <input
              id="m-lf"
              type="number"
              min={0}
              step={1}
              value={draftEntry.longFlights}
              onChange={(e) =>
                updateField('longFlights', Math.max(0, Math.floor(Number(e.target.value) || 0)))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="m-diet" className={labelClass}>
              Diet Tier
            </label>
            <select
              id="m-diet"
              value={draftEntry.dietTier}
              onChange={(e) => updateField('dietTier', e.target.value as DietTier)}
              className={inputClass}
            >
              {DIET_TIERS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="m-waste" className={labelClass}>
              Food Waste Habit
            </label>
            <select
              id="m-waste"
              value={draftEntry.foodWaste}
              onChange={(e) => updateField('foodWaste', e.target.value as FoodWasteHabit)}
              className={inputClass}
            >
              {WASTE_OPTIONS.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="m-cloth" className={labelClass}>
              New Clothing Items Bought
            </label>
            <input
              id="m-cloth"
              type="number"
              min={0}
              step={1}
              value={draftEntry.clothingItems}
              onChange={(e) => updateField('clothingItems', Math.max(0, Number(e.target.value) || 0))}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="m-plas" className={labelClass}>
              Single-Use Plastic Habit
            </label>
            <select
              id="m-plas"
              value={draftEntry.plasticHabit}
              onChange={(e) => updateField('plasticHabit', e.target.value as PlasticHabit)}
              className={inputClass}
            >
              {PLASTIC_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="m-note" className={labelClass}>
              Monthly Note (optional)
            </label>
            <input
              id="m-note"
              type="text"
              maxLength={240}
              placeholder='e.g. "Holiday travel" or "Switched to utility green power"'
              value={draftEntry.note}
              onChange={(e) => updateField('note', e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        {/* Live category breakdown strip for selected month */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 sm:grid-cols-5 font-mono text-xs tabular-nums">
          <div>
            <span className="font-sans text-ink-muted">Home Energy</span>
            <p className="mt-0.5 font-semibold text-ink">{draftEmissions.homeEnergyKg.toFixed(1)} kg</p>
          </div>
          <div>
            <span className="font-sans text-ink-muted">Mobility</span>
            <p className="mt-0.5 font-semibold text-ink">{draftEmissions.mobilityKg.toFixed(1)} kg</p>
          </div>
          <div>
            <span className="font-sans text-ink-muted">Diet</span>
            <p className="mt-0.5 font-semibold text-ink">{draftEmissions.dietKg.toFixed(1)} kg</p>
          </div>
          <div>
            <span className="font-sans text-ink-muted">Consumption</span>
            <p className="mt-0.5 font-semibold text-ink">{draftEmissions.consumptionKg.toFixed(1)} kg</p>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <span className="font-sans text-ink-muted">Month Total</span>
            <p
              className={`mt-0.5 font-semibold ${
                draftEmissions.totalKg <= MONTHLY_1_5C_BUDGET_KG ? 'text-emerald-700' : 'text-orange-700'
              }`}
            >
              {draftEmissions.totalKg.toFixed(1)} kg
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
