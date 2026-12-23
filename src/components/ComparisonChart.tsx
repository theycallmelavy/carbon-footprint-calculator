import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SimulationSummary, TARGET_1_5C_TONS, TargetLens } from '../lib/carbonModel';

interface ComparisonChartProps {
  summary: SimulationSummary;
  targetLens: TargetLens;
}

interface ChartDatum {
  category: string;
  baseline: number;
  simulated: number;
  delta: number;
}

interface TooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  payload?: ChartDatum;
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0].payload;
  return (
    <div className="rounded-lg border border-line bg-surface px-3.5 py-2.5 shadow-md text-xs">
      <p className="font-semibold text-ink mb-1.5">{label}</p>
      <div className="space-y-1 font-mono tabular-nums">
        <div className="flex items-center justify-between gap-5">
          <span className="text-ink-secondary">Baseline:</span>
          <span className="font-semibold text-ink">{datum?.baseline.toFixed(2)} t/yr</span>
        </div>
        <div className="flex items-center justify-between gap-5">
          <span className="text-ink-secondary">Simulated:</span>
          <span className="font-semibold text-forest">{datum?.simulated.toFixed(2)} t/yr</span>
        </div>
        {datum && datum.delta > 0.005 && (
          <div className="flex items-center justify-between gap-5 border-t border-line pt-1 text-emerald-700">
            <span>Saved:</span>
            <span className="font-semibold">-{datum.delta.toFixed(2)} t/yr</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function ComparisonChart({ summary, targetLens }: ComparisonChartProps) {
  const showHalfLine =
    targetLens === 'fifty-pct-2030' &&
    Math.abs(summary.personalHalfMilestoneTons - TARGET_1_5C_TONS) > 0.25;
  const data: ChartDatum[] = [
    {
      category: 'Home Energy',
      baseline: Number((summary.baselineKg.homeEnergy / 1000).toFixed(3)),
      simulated: Number((summary.simulatedKg.homeEnergy / 1000).toFixed(3)),
      delta: Math.max(0, (summary.baselineKg.homeEnergy - summary.simulatedKg.homeEnergy) / 1000),
    },
    {
      category: 'Mobility',
      baseline: Number((summary.baselineKg.mobility / 1000).toFixed(3)),
      simulated: Number((summary.simulatedKg.mobility / 1000).toFixed(3)),
      delta: Math.max(0, (summary.baselineKg.mobility - summary.simulatedKg.mobility) / 1000),
    },
    {
      category: 'Diet',
      baseline: Number((summary.baselineKg.diet / 1000).toFixed(3)),
      simulated: Number((summary.simulatedKg.diet / 1000).toFixed(3)),
      delta: Math.max(0, (summary.baselineKg.diet - summary.simulatedKg.diet) / 1000),
    },
    {
      category: 'Consumption',
      baseline: Number((summary.baselineKg.consumption / 1000).toFixed(3)),
      simulated: Number((summary.simulatedKg.consumption / 1000).toFixed(3)),
      delta: Math.max(0, (summary.baselineKg.consumption - summary.simulatedKg.consumption) / 1000),
    },
    {
      category: 'Total',
      baseline: Number(summary.baselineTons.toFixed(3)),
      simulated: Number(summary.simulatedTons.toFixed(3)),
      delta: Math.max(0, summary.baselineTons - summary.simulatedTons),
    },
  ];

  const maxVal = Math.max(
    4,
    Math.ceil(Math.max(summary.baselineTons, TARGET_1_5C_TONS + 1) * 1.12)
  );

  return (
    <section
      id="chart"
      aria-labelledby="chart-heading"
      className="scroll-mt-20 rounded-xl border border-line bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="chart-heading" className="text-xl font-semibold tracking-tight text-ink">
            Baseline vs. Simulated Breakdown
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            {showHalfLine
              ? `Annual CO2e vs. your 50% by 2030 target (${summary.personalHalfMilestoneTons.toFixed(2)} t) and the 2.5 t 1.5°C budget.`
              : 'Side-by-side annual emissions in metric tons CO2e against the 2.5 t/yr 1.5°C target.'}
          </p>
        </div>
        <span className="text-xs font-mono text-ink-muted tabular-nums whitespace-nowrap shrink-0">
          {showHalfLine
            ? `Lines: 2.5 t (1.5°C) · ${summary.personalHalfMilestoneTons.toFixed(2)} t (50%)`
            : 'Dashed line: 2.5 t (1.5°C Target)'}
        </span>
      </div>

      <div className="mt-6 h-[320px] w-full sm:h-[360px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 18, right: 16, left: -6, bottom: 8 }}
            barGap={6}
            barCategoryGap="24%"
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e4e8e3" vertical={false} />
            <XAxis
              dataKey="category"
              axisLine={{ stroke: '#dce1db' }}
              tickLine={false}
              tick={{ fill: '#48564f', fontSize: 12, fontWeight: 500 }}
            />
            <YAxis
              domain={[0, maxVal]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#66756d', fontSize: 12 }}
              tickFormatter={(val: number) => `${val} t`}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(27, 94, 65, 0.05)' }} />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="square"
              wrapperStyle={{ paddingBottom: 14, fontSize: 12 }}
            />
            <ReferenceLine
              y={TARGET_1_5C_TONS}
              stroke="#b45309"
              strokeWidth={2}
              strokeDasharray="6 4"
              label={{
                value: '2.5 t · 1.5°C Target',
                position: 'insideTopRight',
                fill: '#92400e',
                fontSize: 11,
                fontWeight: 600,
              }}
            />
            {showHalfLine && (
              <ReferenceLine
                y={summary.personalHalfMilestoneTons}
                stroke="#1b5e41"
                strokeWidth={2}
                strokeDasharray="4 4"
                label={{
                  value: `${summary.personalHalfMilestoneTons.toFixed(2)} t · 50% by 2030`,
                  position:
                    Math.abs(summary.personalHalfMilestoneTons - TARGET_1_5C_TONS) < 2
                      ? 'insideTopLeft'
                      : 'insideTopRight',
                  fill: '#1b5e41',
                  fontSize: 11,
                  fontWeight: 600,
                }}
              />
            )}
            <Bar
              dataKey="baseline"
              name="Baseline (t CO2e/yr)"
              fill="#94a39b"
              radius={[4, 4, 0, 0]}
              maxBarSize={44}
            />
            <Bar
              dataKey="simulated"
              name="Simulated (t CO2e/yr)"
              fill="#1b5e41"
              radius={[4, 4, 0, 0]}
              maxBarSize={44}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Concise tabular numeric summary for screen readers & exact precision */}
      <div className="mt-4 border-t border-line pt-4 overflow-x-auto">
        <table className="w-full text-left text-xs font-mono tabular-nums">
          <thead>
            <tr className="text-ink-muted border-b border-line">
              <th className="py-1.5 pr-4 font-medium font-sans">Category</th>
              <th className="py-1.5 px-3 text-right font-medium font-sans">Baseline</th>
              <th className="py-1.5 px-3 text-right font-medium font-sans">Simulated</th>
              <th className="py-1.5 pl-3 text-right font-medium font-sans">Change</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {data.map((row) => (
              <tr key={row.category} className={row.category === 'Total' ? 'font-semibold text-ink' : 'text-ink-secondary'}>
                <td className="py-1.5 pr-4 font-sans">{row.category}</td>
                <td className="py-1.5 px-3 text-right">{row.baseline.toFixed(2)} t</td>
                <td className="py-1.5 px-3 text-right text-forest">{row.simulated.toFixed(2)} t</td>
                <td className={`py-1.5 pl-3 text-right ${row.delta > 0.005 ? 'text-emerald-700' : 'text-ink-muted'}`}>
                  {row.delta > 0.005 ? `-${row.delta.toFixed(2)} t` : '0.00 t'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
