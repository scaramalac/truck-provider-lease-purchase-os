import { clsx } from 'clsx';
import { performanceCategoryColors, performanceCategoryWeights, type PerformanceCategory } from '@/lib/performance/scoring';
import { Pill } from '@/components/ui/primitives';

const categoryLabels: Record<PerformanceCategory, string> = {
  safety: 'Safety',
  compliance: 'Compliance',
  reliability: 'Reliability',
  equipment: 'Equipment',
  productivity: 'Revenue/Productivity',
  financial: 'Financial',
  conduct: 'Professional conduct'
};

export type ScoreCategoryVisual = {
  category: PerformanceCategory;
  score: number | null;
  confidenceStatus: string;
};

function polar(center: number, radius: number, angleDegrees: number) {
  const angle = (angleDegrees - 90) * Math.PI / 180;
  return `${center + radius * Math.cos(angle)} ${center + radius * Math.sin(angle)}`;
}

function arcPath(center: number, radius: number, startAngle: number, endAngle: number) {
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${polar(center, radius, startAngle)} A ${radius} ${radius} 0 ${largeArc} 1 ${polar(center, radius, endAngle)}`;
}

export function ratingTone(status: string): 'green' | 'amber' | 'red' | 'blue' | 'gray' | 'violet' | 'cyan' {
  if (status === 'standard') return 'green';
  if (status === 'provisional') return 'amber';
  if (status === 'safety_review_required' || status === 'disputed') return 'red';
  if (status === 'insufficient_data') return 'cyan';
  return 'gray';
}

export function RatingPill({ status }: { status: string }) {
  return <Pill tone={ratingTone(status)}>{status.replaceAll('_', ' ')}</Pill>;
}

export function PerformanceScoreHero({
  score,
  rawScore,
  grade,
  classification,
  ratingStatus,
  coveragePercent,
  safetyCeiling,
  periodLabel,
  categories,
  compact = false
}: {
  score: number | null;
  rawScore?: number | null;
  grade: string | null;
  classification: string;
  ratingStatus: string;
  coveragePercent: number;
  safetyCeiling: number;
  periodLabel: string;
  categories: ScoreCategoryVisual[];
  compact?: boolean;
}) {
  const center = 110;
  const radius = 82;
  const gapDegrees = 1.8;
  const segments = categories.map((category, categoryIndex) => {
    const weight = performanceCategoryWeights[category.category];
    const span = weight / 100 * 360;
    const start = categories.slice(0, categoryIndex).reduce((sum, prior) => sum + performanceCategoryWeights[prior.category] / 100 * 360, 0);
    const end = start + span;
    const performanceRatio = category.score === null ? 0 : Math.max(0, Math.min(1, category.score / 100));
    const usableSpan = Math.max(0, span - gapDegrees);
    return {
      ...category,
      weight,
      color: performanceCategoryColors[category.category],
      trackPath: arcPath(center, radius, start + gapDegrees / 2, end - gapDegrees / 2),
      scorePath: performanceRatio > 0 ? arcPath(center, radius, start + gapDegrees / 2, start + gapDegrees / 2 + usableSpan * performanceRatio) : null
    };
  });
  const displayScore = score === null ? '—' : score.toFixed(1);
  return <div className={clsx('grid items-center gap-5', compact ? 'sm:grid-cols-[190px_1fr]' : 'lg:grid-cols-[260px_1fr]')}>
    <div className="mx-auto w-full max-w-64">
      <svg viewBox="0 0 220 220" role="img" aria-label={`Performance score ${displayScore} out of 100, grade ${grade ?? 'unavailable'}, coverage ${coveragePercent.toFixed(0)} percent`} className="h-auto w-full drop-shadow-sm">
        <circle cx={center} cy={center} r={radius} fill="none" stroke="rgb(var(--color-panel))" strokeWidth="18" />
        {segments.map((segment) => <g key={segment.category}>
          <path d={segment.trackPath} fill="none" stroke={segment.color} strokeOpacity="0.18" strokeWidth="16" strokeLinecap="round" />
          {segment.scorePath ? <path d={segment.scorePath} fill="none" stroke={segment.color} strokeWidth="16" strokeLinecap="round" /> : null}
        </g>)}
        <text x={center} y="96" textAnchor="middle" className="fill-current text-4xl font-bold" style={{ fontSize: 38, fontWeight: 800 }}>{displayScore}</text>
        <text x={center} y="120" textAnchor="middle" className="fill-current" style={{ fontSize: 13, fontWeight: 700 }}>{grade ?? ratingStatus.replaceAll('_', ' ')}</text>
        <text x={center} y="140" textAnchor="middle" className="fill-current opacity-60" style={{ fontSize: 10 }}>{coveragePercent.toFixed(0)}% coverage</text>
      </svg>
    </div>
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2"><RatingPill status={ratingStatus} /><Pill tone="gray">{periodLabel}</Pill>{safetyCeiling < 100 ? <Pill tone="red">safety ceiling {safetyCeiling}</Pill> : null}</div>
      <h2 className="mt-3 text-xl font-bold tracking-tight text-foreground">{classification.replaceAll('_', ' ')}</h2>
      <p className="mt-2 text-sm leading-6 text-muted">Ring segment length represents the configured category weight; the colored fill within each segment represents actual category performance. Missing or disputed information never counts as perfect performance.</p>
      {rawScore !== undefined && rawScore !== null && score !== null && rawScore !== score ? <p className="mt-2 text-sm font-semibold text-danger">Raw score {rawScore.toFixed(2)} is capped at {score.toFixed(2)} by a verified safety gate.</p> : null}
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {segments.map((segment) => <div key={segment.category} className="flex min-w-0 items-center gap-2 rounded-xl border border-border bg-panel/50 px-3 py-2">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: segment.color }} aria-hidden="true" />
          <div className="min-w-0 flex-1"><div className="truncate text-xs font-semibold text-foreground">{categoryLabels[segment.category]}</div><div className="text-[11px] text-muted">{segment.weight}% weight · {segment.score === null ? 'insufficient' : `${segment.score.toFixed(1)} score`}</div></div>
        </div>)}
      </div>
    </div>
  </div>;
}

export function PerformanceCategoryBar({ label, score, weight, color, detail }: { label: string; score: number | null; weight: number; color: string; detail?: string }) {
  const width = score === null ? 0 : Math.max(0, Math.min(100, score));
  return <div className="min-w-0">
    <div className="flex items-baseline justify-between gap-3 text-sm"><span className="truncate font-semibold text-foreground">{label}</span><span className="shrink-0 text-xs text-muted">{weight}% · {score === null ? 'insufficient data' : score.toFixed(1)}</span></div>
    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-panel" role="img" aria-label={`${label}: ${score === null ? 'insufficient data' : `${score.toFixed(1)} out of 100`}`}>
      {score === null ? <div className="h-full w-full bg-[repeating-linear-gradient(135deg,rgb(var(--color-muted)/.25)_0_8px,transparent_8px_16px)]" /> : <div className="h-full rounded-full transition-all duration-500 ease-premium" style={{ width: `${width}%`, background: `linear-gradient(90deg, ${color}, ${color}cc)` }} />}
    </div>
    {detail ? <div className="mt-1 text-xs text-muted">{detail}</div> : null}
  </div>;
}


export function PerformanceRadarChart({ values }: { values: { category: PerformanceCategory; score: number | null }[] }) {
  const center = 110;
  const maxRadius = 78;
  const axisStep = 360 / values.length;
  const pointFor = (index: number, ratio: number) => polar(center, maxRadius * ratio, index * axisStep);
  const polygon = values.map((value, index) => pointFor(index, Math.max(0, Math.min(1, (value.score ?? 0) / 100)))).join(' ');
  const rings = [0.25, 0.5, 0.75, 1];
  return <div className="min-w-0">
    <svg viewBox="0 0 220 220" role="img" aria-label="Fleet seven-category radar chart" className="mx-auto h-64 w-full max-w-sm">
      {rings.map((ring) => <polygon key={ring} points={values.map((_, index) => pointFor(index, ring)).join(' ')} fill="none" stroke="rgb(var(--color-border))" strokeWidth="1" />)}
      {values.map((value, index) => {
        const end = pointFor(index, 1).split(' ').map(Number);
        const labelPoint = pointFor(index, 1.16).split(' ').map(Number);
        return <g key={value.category}>
          <line x1={center} y1={center} x2={end[0]} y2={end[1]} stroke="rgb(var(--color-border))" strokeWidth="1" />
          <text x={labelPoint[0]} y={labelPoint[1]} textAnchor="middle" className="fill-current opacity-70" style={{ fontSize: 9, fontWeight: 650 }}>{categoryLabels[value.category].replace('Professional conduct', 'Conduct').replace('Revenue/Productivity', 'Revenue')}</text>
        </g>;
      })}
      {values.every((value) => value.score !== null) ? <polygon points={polygon} fill="#2563EB" fillOpacity=".24" stroke="#2563EB" strokeWidth="3" strokeLinejoin="round" /> : null}
      {values.map((value, index) => value.score === null ? null : <circle key={`${value.category}-point`} cx={Number(pointFor(index, value.score / 100).split(' ')[0])} cy={Number(pointFor(index, value.score / 100).split(' ')[1])} r="4" fill={performanceCategoryColors[value.category]} stroke="rgb(var(--color-card))" strokeWidth="1.5" />)}
    </svg>
    <div className="sr-only">Fleet category radar values: {values.map((value) => `${categoryLabels[value.category]}: ${value.score === null ? 'insufficient data' : value.score.toFixed(1)}`).join('; ')}</div>
  </div>;
}

export function PerformanceTrendChart({ points }: { points: { label: string; score: number | null; coverage: number }[] }) {
  const width = 640;
  const height = 180;
  const padding = 24;
  const valid = points.filter((point) => point.score !== null);
  const xFor = (index: number) => padding + (points.length <= 1 ? 0 : index * (width - padding * 2) / (points.length - 1));
  const yFor = (score: number) => height - padding - (Math.max(0, Math.min(100, score)) / 100) * (height - padding * 2);
  const coordinates = points.map((point, index) => point.score === null ? null : `${xFor(index)},${yFor(point.score)}`).filter(Boolean).join(' ');
  return <div className="min-w-0">
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Score trend with ${valid.length} calculated monthly snapshots`} className="h-44 w-full">
      <line x1={padding} x2={width - padding} y1={yFor(60)} y2={yFor(60)} stroke="#DC2626" strokeOpacity=".35" strokeDasharray="4 5" />
      <line x1={padding} x2={width - padding} y1={yFor(80)} y2={yFor(80)} stroke="#059669" strokeOpacity=".25" strokeDasharray="4 5" />
      {coordinates ? <polyline points={coordinates} fill="none" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /> : null}
      {points.map((point, index) => point.score === null ? null : <circle key={`${point.label}-${index}`} cx={xFor(index)} cy={yFor(point.score)} r="4.5" fill="#2563EB" stroke="rgb(var(--color-card))" strokeWidth="2" />)}
      {points.map((point, index) => <text key={`${point.label}-label-${index}`} x={xFor(index)} y={height - 4} textAnchor="middle" className="fill-current opacity-60" style={{ fontSize: 9 }}>{point.label}</text>)}
    </svg>
    <div className="sr-only">Monthly performance score trend: {points.map((point) => `${point.label}: ${point.score ?? 'insufficient data'} score, ${point.coverage}% coverage`).join('; ')}</div>
  </div>;
}

export { categoryLabels as performanceCategoryLabels };
