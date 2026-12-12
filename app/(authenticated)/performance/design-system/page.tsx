import Link from 'next/link';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { requireManagementContext } from '@/lib/auth/guard';
import { Card, MetricCard, PageHeader, Pill, secondaryButtonClass } from '@/components/ui/primitives';
import { PerformanceCategoryBar, PerformanceScoreHero, performanceCategoryLabels } from '@/components/performance/score-visuals';
import { performanceCategoryColors, performanceCategoryWeights, type PerformanceCategory } from '@/lib/performance/scoring';

const foundationColors = [
  ['Primary navigation', '#0F172A'], ['Light background', '#F1F5F9'], ['Secondary background', '#F8FAFC'], ['Card', '#FFFFFF'], ['Primary text', '#0F172A'], ['Secondary text', '#64748B'], ['Border', '#E2E8F0'], ['Success', '#059669'], ['Critical', '#DC2626'], ['Dark background', '#020617'], ['Dark card', '#0F172A'], ['Dark secondary', '#1E293B']
];
const exampleScores: Record<PerformanceCategory, number> = { safety: 95, compliance: 100, reliability: 90, equipment: 95, productivity: 92, financial: 100, conduct: 100 };

export default async function PerformanceDesignSystemPage() {
  await requireManagementContext('performance.read');
  const categories = (Object.keys(performanceCategoryWeights) as PerformanceCategory[]).map((category) => ({ category, score: exampleScores[category], confidenceStatus: 'complete' }));
  return <div className="space-y-7">
    <PageHeader eyebrow={<Pill tone="blue">mandatory Phase 10 UI specification</Pill>} title="Performance design-system reference" description="Reusable visual language for scorecards, category evidence, data confidence and coaching workflows. Uses the existing application theme tokens plus the required performance category palette." actions={<Link className={secondaryButtonClass} href="/performance"><ArrowLeft className="h-4 w-4" />Performance center</Link>} />

    <Card title="Circular weighted score hero" subtitle="Regression Example A categories 95/100/90/95/92/100/100 produce composite 95.05 and grade A+ under configured weights.">
      <PerformanceScoreHero score={95.05} rawScore={95.05} grade="A+" classification="elite_performance" ratingStatus="standard" coveragePercent={100} safetyCeiling={100} periodLabel="reference example" categories={categories} />
    </Card>

    <section className="grid gap-5 xl:grid-cols-2">
      <Card title="Required category palette" subtitle="Exact colors are semantic category identifiers; labels and values are always textually presented, so meaning does not rely on color alone.">
        <div className="grid gap-3">{(Object.keys(performanceCategoryColors) as PerformanceCategory[]).map((category) => <div key={category} className="flex items-center gap-3 rounded-xl border border-border bg-panel/45 p-3"><span className="h-9 w-9 rounded-xl shadow-sm" style={{ backgroundColor: performanceCategoryColors[category] }} /><div className="min-w-0 flex-1"><div className="font-semibold">{performanceCategoryLabels[category]}</div><div className="font-mono text-xs text-muted">{performanceCategoryColors[category]} · {performanceCategoryWeights[category]}% weight</div></div><CheckCircle2 className="h-5 w-5 text-success" /></div>)}</div>
      </Card>
      <Card title="Foundation color tokens" subtitle="Theme-adaptive surfaces use CSS variables; critical status uses the required #DC2626 reference in performance interfaces.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{foundationColors.map(([name, color]) => <div key={name} className="rounded-xl border border-border bg-panel/45 p-3"><div className="h-10 rounded-lg border border-black/10" style={{ backgroundColor: color }} /><div className="mt-2 truncate text-xs font-semibold">{name}</div><div className="font-mono text-[11px] text-muted">{color}</div></div>)}</div>
      </Card>
    </section>

    <section className="grid gap-5 xl:grid-cols-3">
      <MetricCard label="Data confidence" value="87%" detail="coverage and confidence are explicit" tone="cyan" />
      <MetricCard label="Safety ceiling" value="59" detail="critical review state uses text + color" tone="red" />
      <MetricCard label="Coaching plans" value="4 open" detail="evidence-based workflow state" tone="violet" />
    </section>

    <Card title="Category progress-bar language" subtitle="Progress animation remains restrained and honors reduced-motion preferences through the global CSS rule.">
      <div className="space-y-4">{categories.map((category) => <PerformanceCategoryBar key={category.category} label={performanceCategoryLabels[category.category]} score={category.score} weight={performanceCategoryWeights[category.category]} color={performanceCategoryColors[category.category]} detail="reference evidence state" />)}</div>
    </Card>
  </div>;
}

export const dynamic = 'force-dynamic';
